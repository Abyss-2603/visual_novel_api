import { Pool } from 'pg';
import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export async function POST(request: Request) {
    try {
        const { email, code, newPassword } = await request.json();

        const result = await pool.query(
            'SELECT id FROM users WHERE email = $1 AND recovery_code = $2 AND code_expiry > NOW()',
            [email, code]
        );

        if (result.rows.length === 0) {
            return NextResponse.json({ message: 'El código es incorrecto o ha expirado.' }, { status: 400 });
        }

        const saltRounds = 10;
        const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

        await pool.query(
            'UPDATE users SET password_hash = $1, recovery_code = NULL, code_expiry = NULL WHERE email = $2',
            [newPasswordHash, email]
        );

        return NextResponse.json({ message: 'Contraseña restablecida con éxito.' }, { status: 200 });

    } catch (error) {
        return NextResponse.json({ message: 'Error interno del servidor.' }, { status: 500 });
    }
}