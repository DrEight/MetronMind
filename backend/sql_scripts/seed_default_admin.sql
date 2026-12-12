-- Seed the default MetronMind administrator (Postgres / Neon).
-- Run after `alembic upgrade head`.
-- Credentials: admin@metronmind.com / MetroAdmin8!
-- The password is stored as a bcrypt hash compatible with app.services.auth_service.

INSERT INTO users (email, hashed_password, full_name, role, is_active)
VALUES (
    'admin@metronmind.com',
    '$2b$12$HcU10.duhF853nVRQsgFpuYoTxr807G6YL0JbK.STZmmohbvse/Ta',
    'MetronMind Admin',
    'admin',
    TRUE
)
ON CONFLICT ON CONSTRAINT uq_users_email DO NOTHING;
