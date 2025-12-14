import { Pool } from 'pg';
import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt'; 

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export async function POST(request: Request) {
    try {
        const { username, password } = await request.json();

        const result = await pool.query(
            'SELECT id, username, password_hash FROM users WHERE username = $1', 
            [username]
        );
        if (result.rows.length === 0) {
            return NextResponse.json({ message: 'Usuario o contraseña incorrectos.' }, { status: 401 });
        }

        const user = result.rows[0];
        const match = await bcrypt.compare(password, user.password_hash);

        if (match) {
            return NextResponse.json({ message: 'Inicio de sesión exitoso.', user: { id: user.id, username: user.username } }, { status: 200 });
        } else {
            return NextResponse.json({ message: 'Usuario o contraseña incorrectos.' }, { status: 401 });
        }

    } catch (error) {
        console.error('Error de inicio de sesión:', error);
        return NextResponse.json({ message: 'Error interno del servidor.' }, { status: 500 });
    }
}