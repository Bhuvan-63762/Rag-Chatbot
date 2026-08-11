# import os
# from contextlib import asynccontextmanager

# from fastapi import FastAPI, HTTPException, Request
# from fastapi.middleware.cors import CORSMiddleware
# from fastapi.staticfiles import StaticFiles
# from fastapi.responses import JSONResponse

# import src  # noqa: F401 — register ORM models

# from config.environment import MEDIA_PATH
# from shared import get_logger, log_error
# from src.routes.users.router import router as users_router

# logger = get_logger(__name__)


# @asynccontextmanager
# async def lifespan(app: FastAPI):
#     yield


# app = FastAPI(title="RAG Chatbot API", version="0.1.0", lifespan=lifespan)

# app.add_middleware(
#     CORSMiddleware,
#     allow_origins=["*"],
#     allow_credentials=True,
#     allow_methods=["*"],
#     allow_headers=["*"],
# )


# @app.get("/")
# async def root():
#     return {"message": "RAG Chatbot backend running", "status": "ok"}


# @app.get("/health")
# async def health():
#     return {"status": "healthy"}


# app.include_router(users_router, prefix="/users")

# os.makedirs(MEDIA_PATH, exist_ok=True)
# app.mount(
#     "/media",
#     StaticFiles(directory=MEDIA_PATH),
#     name="media",
# )                                                                                                                                                                                                                                                                                                 


# @app.exception_handler(Exception)
# async def global_exception_handler(request: Request, exc: Exception):
#     if isinstance(exc, HTTPException):
#         return JSONResponse(
#             status_code=exc.status_code,
#             content={
#                 "success": False,
#                 "status": exc.status_code,
#                 "message": str(exc.detail),
#                 "error": str(exc.detail),
#             },
#         )

#     from shared.debug_log import debug_log

#     # #region agent log
#     debug_log(
#         "A",
#         "main.py:global_exception_handler",
#         "unhandled_exception",
#         {
#             "path": str(request.url.path),
#             "method": request.method,
#             "exc_type": type(exc).__name__,
#             "exc_msg": str(exc)[:500],
#         },
#     )
#     # #endregion
#     log_error(logger, "Unhandled exception", exception=str(exc))
#     return JSONResponse(
#         status_code=500,
#         content={
#             "success": False,
#             "status": 500,
#             "message": "Internal Server Error",
#             "error": str(exc),
#         },
#     )

import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv

# FIX: Load environment variables from .env BEFORE any other imports run
load_dotenv()

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse

import src  # noqa: F401 — register ORM models

from config.environment import MEDIA_PATH
from shared import get_logger, log_error
from src.routes.users.router import router as users_router

logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield


app = FastAPI(title="RAG Chatbot API", version="0.1.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {"message": "RAG Chatbot backend running", "status": "ok"}


@app.get("/health")
async def health():
    return {"status": "healthy"}


app.include_router(users_router, prefix="/users")

os.makedirs(MEDIA_PATH, exist_ok=True)
app.mount(
    "/media",
    StaticFiles(directory=MEDIA_PATH),
    name="media",
)


@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    if isinstance(exc, HTTPException):
        return JSONResponse(
            status_code=exc.status_code,
            content={
                "success": False,
                "status": exc.status_code,
                "message": str(exc.detail),
                "error": str(exc.detail),
            },
        )

    from shared.debug_log import debug_log

    # #region agent log
    debug_log(
        "A",
        "main.py:global_exception_handler",
        "unhandled_exception",
        {
            "path": str(request.url.path),
            "method": request.method,
            "exc_type": type(exc).__name__,
            "exc_msg": str(exc)[:500],
        },
    )
    # #endregion
    log_error(logger, "Unhandled exception", exception=str(exc))
    return JSONResponse(
        status_code=500,
        content={
            "success": False,
            "status": 500,
            "message": "Internal Server Error",
            "error": str(exc),
        },
    )