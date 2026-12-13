// Pivô da N×N: usuário ↔ loja ("lojas que eu sigo"). Só quem segue a loja entra na sala dela
export async function up(db) {
    await db.query(`
        CREATE TABLE user_stores (
            id SERIAL PRIMARY KEY,
            id_user INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
            id_store INTEGER NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            UNIQUE (id_user, id_store)
        )
    `)
}

export async function down(db) {
    await db.query('DROP TABLE user_stores')
}
