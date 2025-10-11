FROM node:22.14 AS frontend_builder

RUN mkdir frontend

WORKDIR /frontend

COPY frontend/package.json .
COPY frontend/package-lock.json .

RUN npm i

FROM node:22.14 AS frontend_build

WORKDIR /frontend

COPY frontend/vite.config.ts .
COPY frontend/index.html .
COPY frontend/src/ ./src/
COPY frontend/public/ ./public/
COPY frontend/package.json .
COPY frontend/package-lock.json .
COPY --from=frontend_builder /frontend/node_modules/ /frontend/node_modules

# RUN ls
RUN npm run build

# BACKEND APP
FROM python:3.9.6-slim AS builder

RUN mkdir backend

WORKDIR /backend

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1 


RUN python3 -m pip install --upgrade pip

COPY rest/requirements.txt ./

RUN python3 -m pip install --no-cache-dir -r requirements.txt


# prod stage
FROM python:3.9.6-slim
RUN useradd appuser && mkdir /backend && chown -R appuser /backend

COPY --from=builder /usr/local/lib/python3.9/site-packages/ /usr/local/lib/python3.9/site-packages/
COPY --from=builder /usr/local/bin/ /usr/local/bin/
RUN mkdir frontend
COPY --from=frontend_build /frontend/dist /frontend/dist

WORKDIR /backend

# Set environment variables to optimize Python
ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1 


COPY --chown=appuser:appuser ./rest .

USER appuser

WORKDIR /backend/src

EXPOSE 8000

# Uncomment for dev build when using SQLITE

# RUN python3 manage.py makemigrations
RUN python3 manage.py migrate
# RUN python3 manage.py week10demo
RUN python3 manage.py collectstatic

# CMD ["/bin/ls", "-R"]
CMD ["python3", "-m", "gunicorn", "--bind", "0.0.0.0", "src.wsgi"]