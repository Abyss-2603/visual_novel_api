import { Pool } from 'pg';
import { NextResponse } from 'next/server';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const generateCode = () => Math.random().toString(36).substring(2, 10).toUpperCase(); 

export async function POST(request: Request) {
    try {
        const { email } = await request.json();
        const userResult = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
        
        if (userResult.rows.length === 0) {
            return NextResponse.json({ message: 'Si el email existe, se enviará un código.' }, { status: 200 });
        }

        const recoveryCode = generateCode();
        const expiryTime = new Date(Date.now() + 900000); 

        await pool.query(
            'UPDATE users SET recovery_code = $1, code_expiry = $2 WHERE email = $3',
            [recoveryCode, expiryTime, email]
        );

        console.log(`[RECUPERACIÓN] Código para ${email}: ${recoveryCode}`);
        
        return NextResponse.json({ message: 'Código enviado.' }, { status: 200 });

    } catch (error) {
        return NextResponse.json({ message: 'Error interno del servidor.' }, { status: 500 });
    }
}