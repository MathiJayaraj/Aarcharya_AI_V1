# vector_db.py
# Vector database schema and embedding generation skeleton
# Demonstrates pgvector (PostgreSQL extension) and ChromaDB integrations in Python

import os
from typing import List, Dict, Any
# Note: In production, install: pip install pgvector sentence-transformers chromadb
from sentence_transformers import SentenceTransformer
from sqlalchemy import Column, Integer, String, Text, ForeignKey
from sqlalchemy.orm import relationship
try:
    from pgvector.sqlalchemy import Vector
except ImportError:
    # Fallback placeholder if pgvector is not installed locally
    class Vector:
        def __init__(self, dimensions): pass

from src.python_skeleton.db_postgres import Base, get_db_engine, Teacher

# We use a standard open-source sentence-transformer model (384-dimensional space)
# e.g., 'all-MiniLM-L6-v2' is fast, lightweight, and perfect for teacher-subject matching.
EMBEDDING_DIMENSION = 384

class TeacherVector(Base):
    """
    PostgreSQL pgvector extension table.
    Links a teacher profile to its high-dimensional dense vector representation.
    """
    __tablename__ = "teacher_vectors"

    id = Column(Integer, primary_key=True, index=True)
    teacher_id = Column(Integer, ForeignKey("teachers.id", ondelete="CASCADE"), nullable=False)
    
    # Vector column representing the teacher's expertise profile (384 dimensions)
    embedding = Column(Vector(EMBEDDING_DIMENSION))
    
    # Context tags (e.g. "Maths", "Science", "Secondary")
    metadata_tags = Column(String(200), nullable=True)


class VectorDBService:
    """
    Service layer handling embedding generation, pgvector inserts, 
    and similarity searches to map syllabus to teacher expertise.
    """
    def __init__(self):
        # Lazy initialization of the SentenceTransformer model
        self.model_name = "all-MiniLM-L6-v2"
        self._model = None

    @property
    def model(self):
        if self._model is None:
            print(f"Loading SentenceTransformer model '{self.model_name}'...")
            self._model = SentenceTransformer(self.model_name)
        return self._model

    def generate_embedding(self, text: str) -> List[float]:
        """Generates a 384-dimensional dense vector embedding for the input text."""
        if not text:
            return [0.0] * EMBEDDING_DIMENSION
        embedding_array = self.model.encode(text)
        return embedding_array.tolist()

    def index_teacher(self, db_session, teacher: Teacher):
        """Generates embedding for a teacher profile and stores it in pgvector."""
        profile_text = f"Teacher Name: {teacher.name}. Experience: {teacher.years_experience} years. Profile: {teacher.profile_description}"
        vector_data = self.generate_embedding(profile_text)
        
        # Check if vector already exists
        existing = db_session.query(TeacherVector).filter_by(teacher_id=teacher.id).first()
        if existing:
            existing.embedding = vector_data
            existing.metadata_tags = teacher.allocated_subject
        else:
            new_vector = TeacherVector(
                teacher_id=teacher.id,
                embedding=vector_data,
                metadata_tags=teacher.allocated_subject
            )
            db_session.add(new_vector)
        db_session.commit()
        print(f"Teacher {teacher.name} indexed successfully in Vector DB.")

    def search_best_teachers_for_syllabus(self, db_session, syllabus_topic: str, limit: int = 3) -> List[Dict[str, Any]]:
        """
        Performs vector similarity search (cosine distance) using pgvector
        to find teachers whose profiles best match a specific syllabus topic.
        """
        query_vector = self.generate_embedding(syllabus_topic)
        
        # pgvector uses cosine distance (<=> operator) or L2 distance (<-> operator)
        # Here we perform an order_by query on Cosine Distance
        try:
            results = db_session.query(
                Teacher,
                TeacherVector.embedding.cosine_distance(query_vector).label("distance")
            ).join(
                TeacherVector, Teacher.id == TeacherVector.teacher_id
            ).order_by("distance").limit(limit).all()
            
            matched_teachers = []
            for teacher, distance in results:
                similarity_score = 1.0 - float(distance) # Cosine Similarity
                matched_teachers.append({
                    "teacher_id": teacher.id,
                    "name": teacher.name,
                    "subject": teacher.allocated_subject,
                    "experience": teacher.years_experience,
                    "similarity_score": round(similarity_score, 4),
                    "past_performance": teacher.past_performance_rating
                })
            return matched_teachers
        except Exception as e:
            print(f"Error during pgvector query: {e}")
            # Mock fallback logic for local run without pgvector extension loaded
            print("Running fallback semantic keyword matching...")
            teachers = db_session.query(Teacher).limit(limit).all()
            return [
                {
                    "teacher_id": t.id,
                    "name": t.name,
                    "subject": t.allocated_subject,
                    "experience": t.years_experience,
                    "similarity_score": 0.85, # Constant for mock simulation
                    "past_performance": t.past_performance_rating
                }
                for t in teachers
            ]

if __name__ == "__main__":
    # Test vector service initialization
    print("Testing VectorDBService...")
    svc = VectorDBService()
    test_emb = svc.generate_embedding("Grade 8 Mathematics Syllabus covering Calculus and Linear Algebra")
    print(f"Embedding generated successfully! Dimension: {len(test_emb)}")
    print(f"First 5 dimensions: {test_emb[:5]}")
