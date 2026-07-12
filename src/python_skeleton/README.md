# Python FastAPI, PostgreSQL, and Vector DB Skeleton Framework
### Teacher Training & Optimization Platform Backend

This directory contains the production-grade Python skeleton backend requested for the teacher training and classroom optimization platform. It utilizes a robust relational backend, a vector database index, and Scikit-Learn supervised machine learning engines to automate teacher allocation and classroom support.

---

## Architecture Components

1. **Relational Database (`db_postgres.py`)**: 
   - Powered by **PostgreSQL** and **SQLAlchemy ORM**.
   - Contains structured schemas for Teacher Profiles, Grade Syllabi, Students, and Daily Routines.

2. **Vector Database (`vector_db.py`)**:
   - Integrates **pgvector** (PostgreSQL native vector extension) or **ChromaDB**.
   - Encodes teacher profiles and syllabus topics into **384-dimensional dense vectors** using `sentence-transformers` (`all-MiniLM-L6-v2`).
   - Performs semantic Cosine Distance similarity searches to find the most qualified teachers for a specific topic.

3. **Supervised Machine Learning (`ml_engine.py`)**:
   - **Regression Model**: Fits a Ridge Regression model to predict Student Exam Scores based on hours of study, attendance, and history, evaluating performance with $R^2$ (R-squared), MSE, and MAE.
   - **Classification Model**: Trains a Random Forest Classifier to categorize students into capability tiers ("Below Average", "Average", "Meritorious"), tracking precision, recall, F1-scores, and a Confusion Matrix.
   - **Teacher Allocation Model**: Uses Logistic Sigmoid probability mapping to classify teacher-class alignment based on work hours, experience, and past engagement.

4. **REST API Service (`main.py`)**:
   - Built on **FastAPI**.
   - Implements 5 key developer endpoints corresponding to core user stories, integrated with the Gemini 3.5 Flash Model (via the modern `google-genai` SDK) to automate custom worksheets, quizzes, and planners.

---

## Installation & Setup

### 1. Prerequisites
- **Python 3.10+**
- **PostgreSQL 14+** (with the `pgvector` extension installed)
  - To install `pgvector` on Linux: `sudo apt-get install postgresql-14-pgvector`
  - Or run via Docker: `docker run --name pgvector-db -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d pgvector/pgvector:pg14`

### 2. Install Python Dependencies
Create a virtual environment and install the required machine learning and database packages:
```bash
# Create and activate virtual environment
python3 -m venv venv
source venv/bin/activate

# Install packages
pip install fastapi uvicorn pydantic sqlalchemy psycopg2-binary pgvector sentence-transformers scikit-learn numpy pandas google-genai
```

### 3. Environment Variables
Set up your PostgreSQL connection string and Gemini API key:
```bash
export DATABASE_URL="postgresql://postgres:postgres@localhost:5432/teacher_training"
export GEMINI_API_KEY="your_google_gemini_api_key_here"
```

### 4. Initialize Database Tables
Run the database schema script directly to establish tables in PostgreSQL:
```bash
python -m src.python_skeleton.db_postgres
```

### 5. Start the FastAPI REST Server
Boot the local development server:
```bash
uvicorn src.python_skeleton.main:app --host 0.0.0.0 --port 8000 --reload
```
Once started, you can access the interactive Swagger API documentation at:
`http://localhost:8000/docs`

---

## Machine Learning & Evaluation Metrics Checklist

Our supervised models are designed for scientific evaluation:
- **Regression Evaluation**:
  - **Mean Squared Error (MSE)**: Evaluates average squared distance between actual and predicted exam scores.
  - **Mean Absolute Error (MAE)**: Measures average absolute score deviations.
  - **R-squared ($R^2$)**: Quantifies the percentage of student variance explained by study hours and history.
- **Classification Evaluation**:
  - **Confusion Matrix**: Identifies True Positives, False Positives, and False Negatives across the three student capability tiers.
  - **Precision**: Calculates ratio of correct tier classifications to all positive predictions.
  - **Recall**: Calculates ratio of correct tier classifications to actual members.
  - **F1-Score**: Harmonic mean of Precision and Recall, proving classification stability on unbalanced classes.
