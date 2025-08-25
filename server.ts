import express, { Request, Response, NextFunction } from 'express';
import { loggingMiddleware } from './middlewares/loggingMiddleware';
import { errorHandler } from './middlewares/errorHandler';
import { AppError, NotFoundError, ValidationError } from './errors';
import { userRepository } from './repositories/UserRepository';

const app = express();
const port = 3000;

// Middlewares
app.use(express.json());
app.use(loggingMiddleware);

// Rotas com REPOSITÓRIO
app.get('/users', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const users = await userRepository.findAll();
        res.json(users);
    } catch (error) {
        next(error);
    }
});

app.get('/users/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = parseInt(req.params.id);
        
        if (isNaN(id)) {
            throw new ValidationError('ID deve ser um número');
        }

        const user = await userRepository.findById(id);
        if (!user) {
            throw new NotFoundError('Usuário não encontrado');
        }
        
        res.json(user);
    } catch (error) {
        next(error);
    }
});

app.post('/users', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { id, name, email, isActive } = req.body;
        
        if (!id || !name || !email || isActive === undefined) {
            throw new ValidationError('Todos os campos são obrigatórios');
        }

        if (typeof id !== 'number' || typeof name !== 'string' || 
            typeof email !== 'string' || typeof isActive !== 'boolean') {
            throw new ValidationError('Tipos de dados inválidos');
        }

        const existingUser = await userRepository.findByEmail(email);
        if (existingUser) {
            throw new AppError('Email já cadastrado', 409);
        }

        const existingId = await userRepository.findById(id);
        if (existingId) {
            throw new AppError('ID já existe', 409);
        }

        const newUser = await userRepository.create({ id, name, email, isActive });
        res.status(201).json(newUser);
    } catch (error) {
        next(error);
    }
});

app.put('/users/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = parseInt(req.params.id);
        
        if (isNaN(id)) {
            throw new ValidationError('ID deve ser um número');
        }

        const existingUser = await userRepository.findById(id);
        if (!existingUser) {
            throw new NotFoundError('Usuário não encontrado');
        }

        const { name, email, isActive } = req.body;
        
        if (email) {
            const userWithEmail = await userRepository.findByEmail(email);
            if (userWithEmail && userWithEmail.id !== id) {
                throw new AppError('Email já está em uso', 409);
            }
        }

        const updates: any = {};
        if (name !== undefined) updates.name = name;
        if (email !== undefined) updates.email = email;
        if (isActive !== undefined) updates.isActive = isActive;

        await userRepository.update(id, updates);
        const updatedUser = await userRepository.findById(id);
        
        res.json(updatedUser);
    } catch (error) {
        next(error);
    }
});

app.delete('/users/:id', async (req: Request, res: Response, next: NextFunction) => {
    try {
        const id = parseInt(req.params.id);
        
        if (isNaN(id)) {
            throw new ValidationError('ID deve ser um número');
        }

        const existingUser = await userRepository.findById(id);
        if (!existingUser) {
            throw new NotFoundError('Usuário não encontrado');
        }

        await userRepository.delete(id);
        res.status(204).send();
    } catch (error) {
        next(error);
    }
});

// Rota de status
app.get('/status', async (req: Request, res: Response) => {
    const userCount = await userRepository.count();
    res.json({ 
        status: 'OK', 
        users: userCount,
        message: 'API com banco de dados NeDB funcionando!' 
    });
});

// Rota para 404
app.use('*', (req: Request, res: Response, next: NextFunction) => {
    next(new NotFoundError('Rota não encontrada'));
});

// Middleware de erros
app.use(errorHandler);

// Iniciar servidor
app.listen(port, () => {
    console.log(`🚀 API rodando na porta ${port}`);
    console.log(`📝 Logs serão exibidos abaixo para cada requisição:`);
    console.log(`💾 Banco de dados NeDB inicializado!`);
    console.log(`📊 Verifique status em: http://localhost:${port}/status`);
});
