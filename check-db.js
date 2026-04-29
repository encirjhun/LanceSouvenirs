const sql = require('mssql');

const dbConfig = {
    user: 'sa',
    password: 'Optimus_01',
    server: '3.104.96.106',
    port: 1433,
    database: 'MyDevtest',
    options: {
        encrypt: false,
        trustServerCertificate: true,
        enableArithAbort: true,
        cryptoCredentialsDetails: {
            minVersion: 'TLSv1'
        }
    }
};

async function checkDb() {
    try {
        console.log('Connecting to database...');
        const pool = await sql.connect(dbConfig);
        console.log('✅ Connected to SQL Server');

        const result = await pool.request().query('SELECT UserId, Username, FirstName, LastName, Tier FROM dbo.LHA_Users');
        console.log('Users found in LHA_Users:');
        console.table(result.recordset);

        const adminResult = await pool.request().query('SELECT AdminId, Username, Role FROM dbo.LHA_AdminUsers');
        console.log('Users found in LHA_AdminUsers:');
        console.table(adminResult.recordset);

        await pool.close();
    } catch (err) {
        console.error('❌ Database Connection/Query Failed:', err.message);
    }
}

checkDb();
