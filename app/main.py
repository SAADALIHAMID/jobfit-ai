from fastapi import FastAPI

app = FastAPI(title="JobFit AI")

@app.get("/")
def root():
    return {"message": "JobFit AI running"}