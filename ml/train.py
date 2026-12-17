import joblib
import pandas as pd
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.ensemble import GradientBoostingRegressor, RandomForestRegressor
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.metrics import accuracy_score, classification_report
from sklearn.metrics import mean_absolute_error, r2_score
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

FEATURES = [
    "skill_overlap",
    "matched_skills",
    "missing_skills",
    "tfidf_similarity",
    "experience_diff",
    "education_match",
]


def main():
    df = pd.read_csv("data/dataset.csv")
    X = df[FEATURES]
    y_label = df["label"]
    y_score = df["score"]

    X_train, X_test, y_train, y_test, score_train, score_test = train_test_split(
        X, y_label, y_score, test_size=0.2, random_state=42, stratify=y_label
    )

    classifiers = {
        "Logistic Regression": make_pipeline(
            StandardScaler(), LogisticRegression(max_iter=1000)
        ),
        "Random Forest": RandomForestClassifier(n_estimators=200, random_state=42),
        "Gradient Boosting": GradientBoostingClassifier(random_state=42),
    }

    print("=== Classification (Strong / Medium / Weak) ===")
    best_name = None
    best_accuracy = 0
    best_model = None
    for name, model in classifiers.items():
        cv_scores = cross_val_score(model, X_train, y_train, cv=5)
        model.fit(X_train, y_train)
        predictions = model.predict(X_test)
        accuracy = accuracy_score(y_test, predictions)
        print(f"\n{name}")
        print(f"  Cross-validation accuracy: {cv_scores.mean():.3f}")
        print(f"  Test accuracy: {accuracy:.3f}")
        if accuracy > best_accuracy:
            best_accuracy = accuracy
            best_name = name
            best_model = model

    print(f"\nBest classifier: {best_name} ({best_accuracy:.3f})")
    print(classification_report(y_test, best_model.predict(X_test)))
    joblib.dump(best_model, "models/classifier.joblib")

    regressors = {
        "Linear Regression": make_pipeline(StandardScaler(), LinearRegression()),
        "Random Forest": RandomForestRegressor(n_estimators=200, random_state=42),
        "Gradient Boosting": GradientBoostingRegressor(random_state=42),
    }

    print("=== Regression (score 0-100) ===")
    best_reg_name = None
    best_mae = None
    best_regressor = None
    for name, model in regressors.items():
        model.fit(X_train, score_train)
        predictions = model.predict(X_test)
        mae = mean_absolute_error(score_test, predictions)
        r2 = r2_score(score_test, predictions)
        print(f"\n{name}")
        print(f"  MAE: {mae:.2f} points")
        print(f"  R2: {r2:.3f}")
        if best_mae is None or mae < best_mae:
            best_mae = mae
            best_reg_name = name
            best_regressor = model

    print(f"\nBest regressor: {best_reg_name} (MAE {best_mae:.2f})")
    joblib.dump(best_regressor, "models/regressor.joblib")
    print("\nModels save ho gaye: models/classifier.joblib, models/regressor.joblib")


if __name__ == "__main__":
    main()
