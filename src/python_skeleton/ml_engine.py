# ml_engine.py
# Supervised Machine Learning Engine for Teacher-Student Optimization
# Implements Regression, Classification, and Evaluation Metrics using Scikit-Learn

import numpy as np
import pandas as pd
from typing import Dict, Any, Tuple, List
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression, Ridge
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    mean_squared_error, 
    mean_absolute_error, 
    r2_score, 
    classification_report, 
    confusion_matrix, 
    f1_score, 
    precision_score, 
    recall_score, 
    accuracy_score
)

class StudentPerformanceRegression:
    """
    Supervised Regression Module:
    Predicts student final exam scores based on hours studied, class attendance,
    and historical scores.
    """
    def __init__(self):
        self.model = Ridge(alpha=1.0)
        self.coefficients = None
        self.intercept = None

    def prepare_data(self, df: pd.DataFrame) -> Tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
        """Splits the input dataframe into train and test features/targets."""
        # Features: study_hours_per_week, attendance_rate, historical_avg_score
        X = df[['study_hours_per_week', 'attendance_rate', 'historical_avg_score']].values
        # Target: final exam score
        y = df['exam_score'].values
        
        # Supervised split (80% train, 20% test)
        return train_test_split(X, y, test_size=0.2, random_state=42)

    def train(self, X_train: np.ndarray, y_train: np.ndarray) -> Dict[str, Any]:
        """Trains the Regression model on training data."""
        self.model.fit(X_train, y_train)
        self.coefficients = self.model.coef_
        self.intercept = self.model.intercept_
        
        return {
            "slope_coefficients": {
                "study_hours_coef": float(self.coefficients[0]),
                "attendance_coef": float(self.coefficients[1]),
                "historical_coef": float(self.coefficients[2])
            },
            "intercept": float(self.intercept)
        }

    def evaluate(self, X_test: np.ndarray, y_test: np.ndarray) -> Dict[str, float]:
        """Evaluates model performance on testing data using key Regression Metrics."""
        y_pred = self.model.predict(X_test)
        
        # Calculations of metrics
        mse = mean_squared_error(y_test, y_pred)
        mae = mean_absolute_error(y_test, y_pred)
        r2 = r2_score(y_test, y_pred)
        
        return {
            "Mean_Squared_Error_MSE": float(mse),
            "Mean_Absolute_Error_MAE": float(mae),
            "Coefficient_of_Determination_R2": float(r2)
        }


class StudentTierClassification:
    """
    Supervised Classification Module:
    Categorizes students into custom action tiers: Below Average, Average, or Meritorious.
    This enables targeted daily routines and worksheets.
    """
    def __init__(self):
        self.model = RandomForestClassifier(n_estimators=100, max_depth=5, random_state=42)
        self.classes_ = ["Below Average", "Average", "Meritorious"]

    def encode_labels(self, labels: List[str]) -> np.ndarray:
        """Encodes string tiers to numerical classes."""
        mapping = {"Below Average": 0, "Average": 1, "Meritorious": 2}
        return np.array([mapping[label] for label in labels])

    def train(self, X_train: np.ndarray, y_train: np.ndarray):
        """Trains the Random Forest classifier."""
        # y_train should contain encoded classes [0, 1, or 2]
        self.model.fit(X_train, y_train)

    def evaluate(self, X_test: np.ndarray, y_test: np.ndarray) -> Dict[str, Any]:
        """Evaluates classification performance using precision, recall, f1, and confusion matrix."""
        y_pred = self.model.predict(X_test)
        
        # Calculate global classification metrics
        accuracy = accuracy_score(y_test, y_pred)
        precision = precision_score(y_test, y_pred, average='weighted', zero_division=0)
        recall = recall_score(y_test, y_pred, average='weighted', zero_division=0)
        f1 = f1_score(y_test, y_pred, average='weighted', zero_division=0)
        
        # Confusion Matrix
        cm = confusion_matrix(y_test, y_pred)
        
        # Generate per-class precision, recall, f1
        per_class_metrics = {}
        for idx, class_name in enumerate(self.classes_):
            # Binary mask for class
            tp = cm[idx, idx]
            fp = sum(cm[:, idx]) - tp
            fn = sum(cm[idx, :]) - tp
            
            p_score = tp / (tp + fp) if (tp + fp) > 0 else 0.0
            r_score = tp / (tp + fn) if (tp + fn) > 0 else 0.0
            f1_sc = 2 * (p_score * r_score) / (p_score + r_score) if (p_score + r_score) > 0 else 0.0
            
            per_class_metrics[class_name] = {
                "precision": round(p_score, 4),
                "recall": round(r_score, 4),
                "f1_score": round(f1_sc, 4)
            }

        return {
            "accuracy": float(accuracy),
            "weighted_precision": float(precision),
            "weighted_recall": float(recall),
            "weighted_f1_score": float(f1),
            "confusion_matrix": cm.tolist(),
            "per_class_metrics": per_class_metrics
        }


class TeacherAllocationClassifier:
    """
    Supervised Classification for Allocation:
    Classifies if a teacher-grade pairing is a "Match" (1) or "No-Match" (0)
    based on experience alignment, availability, and engagement.
    """
    def __init__(self):
        # We model this using a score threshold matching logic
        # that mimics logistic regression classification probabilities
        pass

    def predict_match_probability(self, teacher_exp: float, teacher_eng: float, teacher_avail: int, req_hours: int) -> float:
        """
        Calculates match likelihood using logistic sigmoid function mapping.
        z = w1 * experience + w2 * engagement + w3 * availability_ratio - bias
        """
        # Weights representing importance of variables in teacher allocation classification
        w_exp = 0.3
        w_eng = 0.4
        w_avail = 0.3
        
        # Calculate feature ratios
        avail_ratio = min(1.0, teacher_avail / req_hours) if req_hours > 0 else 1.0
        norm_exp = min(1.0, teacher_exp / 15.0)  # Max out scale at 15 years
        norm_eng = teacher_eng / 5.0             # Rating on 1-5 scale
        
        # Linear combination
        z = (w_exp * norm_exp * 5) + (w_eng * norm_eng * 5) + (w_avail * avail_ratio * 5) - 3.5
        
        # Sigmoid function for classification probability (0.0 to 1.0)
        probability = 1.0 / (1.0 + np.exp(-z))
        return float(round(probability, 4))


# Test Driver to demonstrate synthetic data and ML evaluation
if __name__ == "__main__":
    print("Generating Synthetic Student Analytics for ML Engine...")
    np.random.seed(42)
    
    # 1. Regression Data
    n_samples = 100
    hours = np.random.uniform(2, 20, n_samples)
    attendance = np.random.uniform(70, 100, n_samples)
    hist_score = np.random.uniform(50, 95, n_samples)
    
    # Target: Score with linear coefficients plus random gaussian noise
    true_score = 1.8 * hours + 0.3 * attendance + 0.4 * hist_score + np.random.normal(0, 4, n_samples)
    exam_score = np.clip(true_score, 0, 100)
    
    # Tiers based on exam score
    tiers = []
    for s in exam_score:
        if s < 60: tiers.append("Below Average")
        elif s < 85: tiers.append("Average")
        else: tiers.append("Meritorious")
        
    df = pd.DataFrame({
        "study_hours_per_week": hours,
        "attendance_rate": attendance,
        "historical_avg_score": hist_score,
        "exam_score": exam_score,
        "actual_tier": tiers
    })
    
    # 2. Train and Evaluate Regression
    reg_engine = StudentPerformanceRegression()
    X_train, X_test, y_train, y_test = reg_engine.prepare_data(df)
    train_results = reg_engine.train(X_train, y_train)
    reg_metrics = reg_engine.evaluate(X_test, y_test)
    
    print("\n--- Regression Model Trained ---")
    print(f"Coefficients (Weights): {train_results['slope_coefficients']}")
    print(f"Intercept (Bias): {train_results['intercept']:.4f}")
    print("\n--- Regression Metrics on Test Set ---")
    for k, v in reg_metrics.items():
        print(f" - {k}: {v:.4f}")

    # 3. Train and Evaluate Classification
    clf_engine = StudentTierClassification()
    y_train_encoded = clf_engine.encode_labels(df.iloc[0:80]["actual_tier"].tolist())
    y_test_encoded = clf_engine.encode_labels(df.iloc[80:]["actual_tier"].tolist())
    
    clf_engine.train(X_train, y_train_encoded)
    clf_metrics = clf_engine.evaluate(X_test, y_test_encoded)
    
    print("\n--- Student Tier Classification Metrics ---")
    print(f" - Global Accuracy: {clf_metrics['accuracy'] * 100:.2f}%")
    print(f" - Weighted F1-Score: {clf_metrics['weighted_f1_score']:.4f}")
    print("\nPer-Class Performance:")
    for cls_name, metrics in clf_metrics["per_class_metrics"].items():
        print(f"   {cls_name:15s} -> Precision: {metrics['precision']:.4f}, Recall: {metrics['recall']:.4f}, F1: {metrics['f1_score']:.4f}")
    
    print("\nConfusion Matrix:")
    print(np.array(clf_metrics["confusion_matrix"]))
