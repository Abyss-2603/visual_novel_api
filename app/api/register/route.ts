import { Pool } from 'pg';
import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt'; 

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export async function POST(request: Request) {
    try {
        const { username, email, password } = await request.json();

        const userCheck = await pool.query(
            'SELECT 1 FROM users WHERE username = $1 OR email = $2', 
            [username, email]
        );
        if (userCheck.rows.length > 0) {
            return NextResponse.json({ message: 'El usuario o email ya están registrados.' }, { status: 409 });
        }

        const saltRounds = 10;
        const password_hash = await bcrypt.hash(password, saltRounds);

        await pool.query(
            'INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3)',
            [username, email, password_hash]
        );

        return NextResponse.json({ message: 'Registro exitoso.' }, { status: 201 });

    } catch (error) {
        console.error('Error de registro:', error);
        return NextResponse.json({ message: 'Error interno del servidor.' }, { status: 500 });
    }
}