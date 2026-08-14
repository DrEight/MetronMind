-- Seed the default MetronMind administrator.
-- the pwd is "MetroAdmin8!" and is stored as a bcrypt hash compatible with app.services.auth_service.
-- Credentials: admin@metronmind.com / MetroAdmin8!
-- The password is stored as a bcrypt hash compatible with app.services.auth_service.

SET NOCOUNT ON;
SET XACT_ABORT ON;

IF OBJECT_ID(N'dbo.users', N'U') IS NULL
BEGIN
    THROW 50001, 'Table dbo.users does not exist. Run create_database.sql first.', 1;
END;

IF NOT EXISTS (
    SELECT 1
    FROM dbo.users
    WHERE email = N'admin@metronmind.com'
)
BEGIN
    INSERT INTO dbo.users (
        email,
        hashed_password,
        full_name,
        role,
        is_active
    )
    VALUES (
        N'admin@metronmind.com',
        N'$2b$12$HcU10.duhF853nVRQsgFpuYoTxr807G6YL0JbK.STZmmohbvse/Ta',
        N'MetronMind Admin',
        N'admin',
        1
    );

    PRINT 'Default admin user created.';
END
ELSE
BEGIN
    PRINT 'Default admin user already exists; no changes made.';
END;
