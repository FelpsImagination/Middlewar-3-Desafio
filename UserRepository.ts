import { join } from 'path';
import Datastore from 'nedb';
import { IUser } from '../interfaces';

// Interface para o documento do NeDB
interface NedbUser extends IUser {
    _id?: string;
    createdAt?: Date;
    updatedAt?: Date;
}

export class UserRepository {
    private db: Datastore;

    constructor() {
        this.db = new Datastore({
            filename: join(__dirname, '../data/users.db'),
            autoload: true,
            timestampData: true
        });
    }

    // CREATE - Criar usuário
    async create(user: Omit<IUser, '_id' | 'createdAt' | 'updatedAt'>): Promise<NedbUser> {
        return new Promise((resolve, reject) => {
            this.db.insert(user, (err, newUser) => {
                if (err) reject(err);
                else resolve(newUser as NedbUser);
            });
        });
    }

    // READ - Buscar todos os usuários
    async findAll(): Promise<NedbUser[]> {
        return new Promise((resolve, reject) => {
            this.db.find({}).sort({ createdAt: -1 }).exec((err, users) => {
                if (err) reject(err);
                else resolve(users as NedbUser[]);
            });
        });
    }

    // READ - Buscar usuário por ID
    async findById(id: number): Promise<NedbUser | null> {
        return new Promise((resolve, reject) => {
            this.db.findOne({ id }, (err, user) => {
                if (err) reject(err);
                else resolve(user as NedbUser | null);
            });
        });
    }

    // READ - Buscar usuário por email
    async findByEmail(email: string): Promise<NedbUser | null> {
        return new Promise((resolve, reject) => {
            this.db.findOne({ email }, (err, user) => {
                if (err) reject(err);
                else resolve(user as NedbUser | null);
            });
        });
    }

    // UPDATE - Atualizar usuário
    async update(id: number, updates: Partial<IUser>): Promise<number> {
        return new Promise((resolve, reject) => {
            this.db.update(
                { id },
                { $set: { ...updates, updatedAt: new Date() } },
                { returnUpdatedDocs: false },
                (err, numUpdated) => {
                    if (err) reject(err);
                    else resolve(numUpdated);
                }
            );
        });
    }

    // DELETE - Remover usuário
    async delete(id: number): Promise<number> {
        return new Promise((resolve, reject) => {
            this.db.remove({ id }, {}, (err, numRemoved) => {
                if (err) reject(err);
                else resolve(numRemoved);
            });
        });
    }

    // COUNT - Contar usuários
    async count(): Promise<number> {
        return new Promise((resolve, reject) => {
            this.db.count({}, (err, count) => {
                if (err) reject(err);
                else resolve(count);
            });
        });
    }
}

export const userRepository = new UserRepository();
