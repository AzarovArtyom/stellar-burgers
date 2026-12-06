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

    expect(state.bun).not.toBeNull();
    expect(state.bun).toMatchObject(bun);
    expect(typeof state.bun?.id).toBe('string');
    expect(state.bun?.id).toBeTruthy();

    const anotherAction = addIngredient(bun);

    expect(action.payload.id).not.toBe(anotherAction.payload.id);
    expect(state.ingredients).toEqual([]);
  });

  test('добавляет начинку', () => {
    const action = addIngredient(filling);
    const state = constructorSlice.reducer(undefined, action);

    expect(state.ingredients).toHaveLength(1);
    expect(state.ingredients[0]).toMatchObject(filling);
    expect(typeof state.ingredients[0]?.id).toBe('string');
    expect(state.ingredients[0]?.id).toBeTruthy();
    expect(state.bun).toBeNull();
  });

  test('удаляет начинку, сохраняя остальные', () => {
    const ingredientToRemove: TConstructorIngredient = {
      ...filling,
      id: 'ingredient-1',
    };

    const ingredientToKeep: TConstructorIngredient = {
      ...filling,
      _id: 'filling-2',
      id: 'ingredient-2',
      name: 'Вторая котлета',
    };

    const initialState: TConstructorState = {
      bun: null,
      ingredients: [ingredientToRemove, ingredientToKeep],
    };

    const state = constructorSlice.reducer(
      initialState,
      removeIngredient('ingredient-1')
    );

    expect(state.ingredients).toEqual([ingredientToKeep]);
    expect(state.ingredients).toHaveLength(1);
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
