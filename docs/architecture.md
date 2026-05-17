# Architecture

## Monorepo Boundaries

- `apps/frontend` owns the learner, teacher, and admin web experience.
- `apps/backend` owns authentication, authorization, content APIs, exam APIs, and persistence.
- PostgreSQL stores transactional data and metadata for courses, slides, media, MCQs, exam attempts, and results.
- Large slide assets should be stored externally in object storage or a tile server. The database should keep metadata and viewer URLs.

## Recommended Production Services

- Object storage for slide tiles, gallery media, and lesson video files.
- A tile server for whole-slide microscopy images.
- Redis/Celery for background slide processing and result calculation.
- Separate admin and learner deployments if traffic or security boundaries require it later.
