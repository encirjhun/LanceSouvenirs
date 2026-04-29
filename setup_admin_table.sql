-- Create Admin Users Table
-- Run this script in your SQL Server database (MyDevtest)

USE MyDevtest;
GO

-- Create the Admin Users table
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'LHA_AdminUsers')
BEGIN
    CREATE TABLE LHA_AdminUsers (
        AdminId INT PRIMARY KEY IDENTITY(1,1),
        Username NVARCHAR(100) UNIQUE NOT NULL,
        PasswordHash NVARCHAR(255) NOT NULL,
        Email NVARCHAR(255),
        Role NVARCHAR(50) DEFAULT 'admin',
        CreatedAt DATETIME DEFAULT GETDATE(),
        LastLogin DATETIME
    );
    
    PRINT 'Table LHA_AdminUsers created successfully';
END
ELSE
BEGIN
    PRINT 'Table LHA_AdminUsers already exists';
END
GO

-- Note: To create your first admin user, you'll need to run the Node.js script
-- after updating server.js with the new authentication system
