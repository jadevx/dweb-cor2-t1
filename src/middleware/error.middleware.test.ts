import { Request, Response, NextFunction } from 'express';
import { errorHandler } from './error.middleware';
import { AppError, NotFoundError, ValidationError } from '../errors/app-error';

function createMockRes() {
  const res: Partial<Response> = {};
  res.status = jest.fn().mockReturnValue(res);
  res.json = jest.fn().mockReturnValue(res);
  return res as Response;
}

const mockReq = {} as Request;
const mockNext = jest.fn() as NextFunction;

describe('errorHandler', () => {
  it('should respond with statusCode and message for AppError', () => {
    const res = createMockRes();
    const error = new AppError('algo salió mal', 422);

    errorHandler(error, mockReq, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(422);
    expect(res.json).toHaveBeenCalledWith({ error: 'algo salió mal' });
  });

  it('should respond with 404 for NotFoundError', () => {
    const res = createMockRes();
    const error = new NotFoundError('personaje no encontrado');

    errorHandler(error, mockReq, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ error: 'personaje no encontrado' });
  });

  it('should respond with 400 for ValidationError', () => {
    const res = createMockRes();
    const error = new ValidationError('campo requerido');

    errorHandler(error, mockReq, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'campo requerido' });
  });

  it('should respond with 400 for SyntaxError from malformed JSON', () => {
    const res = createMockRes();
    const error = new SyntaxError('Unexpected token');
    (error as any).body = 'invalid json';

    errorHandler(error, mockReq, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Formato JSON inválido' });
  });

  it('should respond with 500 and generic message for unknown errors', () => {
    const res = createMockRes();
    const error = new Error('something unexpected');

    errorHandler(error, mockReq, res, mockNext);

    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Error interno del servidor' });
  });

  it('should not expose internal details for unknown errors', () => {
    const res = createMockRes();
    const error = new Error('database connection failed: password=secret');

    errorHandler(error, mockReq, res, mockNext);

    expect(res.json).toHaveBeenCalledWith({ error: 'Error interno del servidor' });
  });

  it('should always return { error: string } format', () => {
    const res = createMockRes();
    const errors = [
      new AppError('test', 400),
      new NotFoundError('not found'),
      new ValidationError('invalid'),
      new Error('unknown'),
    ];

    for (const err of errors) {
      const r = createMockRes();
      errorHandler(err, mockReq, r, mockNext);
      const call = (r.json as jest.Mock).mock.calls[0][0];
      expect(call).toHaveProperty('error');
      expect(typeof call.error).toBe('string');
    }
  });
});
