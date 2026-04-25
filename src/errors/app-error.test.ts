import { AppError, NotFoundError, ValidationError } from './app-error';

describe('AppError', () => {
  it('should set message and statusCode', () => {
    const error = new AppError('something went wrong', 500);
    expect(error.message).toBe('something went wrong');
    expect(error.statusCode).toBe(500);
    expect(error.name).toBe('AppError');
  });

  it('should be an instance of Error', () => {
    const error = new AppError('test', 400);
    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(AppError);
  });
});

describe('NotFoundError', () => {
  it('should set statusCode to 404', () => {
    const error = new NotFoundError('not found');
    expect(error.statusCode).toBe(404);
    expect(error.message).toBe('not found');
    expect(error.name).toBe('NotFoundError');
  });

  it('should be an instance of AppError and Error', () => {
    const error = new NotFoundError('missing');
    expect(error).toBeInstanceOf(AppError);
    expect(error).toBeInstanceOf(Error);
  });
});

describe('ValidationError', () => {
  it('should set statusCode to 400', () => {
    const error = new ValidationError('invalid input');
    expect(error.statusCode).toBe(400);
    expect(error.message).toBe('invalid input');
    expect(error.name).toBe('ValidationError');
  });

  it('should be an instance of AppError and Error', () => {
    const error = new ValidationError('bad data');
    expect(error).toBeInstanceOf(AppError);
    expect(error).toBeInstanceOf(Error);
  });
});
