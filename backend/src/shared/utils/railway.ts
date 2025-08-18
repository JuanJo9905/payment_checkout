import { Result } from './result';

export class Railway<T> {
  constructor(private result: Promise<Result<T>>) {}

  static of<U>(value: U): Railway<U> {
    return new Railway(Promise.resolve(Result.ok(value)));
  }

  bind<U>(func: (value: T) => Promise<Result<U>>): Railway<U> {
    return new Railway(
      this.result.then(async (result) => {
        if (result.isFailure) {
          return Result.fail<U>(result.error);
        }
        return func(result.getValue());
      })
    );
  }

  map<U>(func: (value: T) => U): Railway<U> {
    return new Railway(
      this.result.then((result) => {
        if (result.isFailure) {
          return Result.fail<U>(result.error);
        }
        return Result.ok(func(result.getValue()));
      })
    );
  }

  // Agregar método execute que faltaba
  async execute(): Promise<Result<T>> {
    return this.result;
  }
}
