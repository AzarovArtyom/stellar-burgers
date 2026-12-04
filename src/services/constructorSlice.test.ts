import {
  constructorSlice,
  addIngredient,
  removeIngredient,
  moveIngredient,
  clearConstructor,
} from './constructorSlice';

import type {
  TIngredient,
  TConstructorIngredient,
  TConstructorState,
} from '../utils/types';

const bun: TIngredient = {
  _id: 'bun-1',
  name: 'Булка',
  type: 'bun',
  proteins: 10,
  fat: 5,
  carbohydrates: 20,
  calories: 100,
  price: 100,
  image: 'image.png',
  image_large: 'image-large.png',
  image_mobile: 'image-mobile.png',
};

const filling: TIngredient = {
  ...bun,
  _id: 'filling-1',
  name: 'Котлета',
  type: 'main',
};

describe('constructorSlice', () => {
  test('возвращает начальное состояние', () => {
    const state = constructorSlice.reducer(undefined, {
      type: 'UNKNOWN',
    });

    expect(state).toEqual({
      bun: null,
      ingredients: [],
    });
  });

  test('добавляет булку', () => {
    const action = addIngredient(bun);
    const state = constructorSlice.reducer(undefined, action);

    expect(state.bun).toEqual(action.payload);
    expect(state.ingredients).toEqual([]);
  });

  test('добавляет начинку', () => {
    const action = addIngredient(filling);
    const state = constructorSlice.reducer(undefined, action);

    expect(state.ingredients).toEqual([action.payload]);
  });

  test('удаляет начинку', () => {
    const ingredient: TConstructorIngredient = {
      ...filling,
      id: 'ingredient-1',
    };

    const initialState: TConstructorState = {
      bun: null,
      ingredients: [ingredient],
    };

    const state = constructorSlice.reducer(
      initialState,
      removeIngredient('ingredient-1')
    );

    expect(state.ingredients).toEqual([]);
  });

  test('перемещает начинку', () => {
    const first = { ...filling, id: '1' };
    const second = { ...filling, id: '2' };
    const third = { ...filling, id: '3' };

    const initialState: TConstructorState = {
      bun: null,
      ingredients: [first, second, third],
    };

    const state = constructorSlice.reducer(
      initialState,
      moveIngredient({ fromIndex: 0, toIndex: 2 })
    );

    expect(state.ingredients).toEqual([second, third, first]);
  });

  test('очищает конструктор', () => {
    const initialState: TConstructorState = {
      bun: { ...bun, id: 'bun-id' },
      ingredients: [{ ...filling, id: 'ingredient-1' }],
    };

    const state = constructorSlice.reducer(initialState, clearConstructor());

    expect(state).toEqual({
      bun: null,
      ingredients: [],
    });
  });
});
