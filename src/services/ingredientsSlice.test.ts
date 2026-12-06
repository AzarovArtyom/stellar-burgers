import { ingredientsSlice, fetchIngredients } from './ingredientsSlice';

import type { TIngredient } from '../utils/types';

const mockIngredients: TIngredient[] = [
  {
    _id: '1',
    name: 'Краторная булка',
    type: 'bun',
    proteins: 10,
    fat: 5,
    carbohydrates: 20,
    calories: 100,
    price: 100,
    image: 'image.png',
    image_large: 'image-large.png',
    image_mobile: 'image-mobile.png',
  },
];

describe('ingredientsSlice', () => {
  test('возвращает начальное состояние', () => {
    const state = ingredientsSlice.reducer(undefined, {
      type: 'unknown',
    });

    expect(state).toEqual({
      ingredients: [],
      isLoading: false,
      error: null,
    });
  });

  test('обрабатывает загрузку ингредиентов', () => {
    const state = ingredientsSlice.reducer(
      {
        ingredients: [],
        isLoading: false,
        error: { message: 'Старая ошибка' },
      },
      fetchIngredients.pending('requestId')
    );

    expect(state.isLoading).toBe(true);
    expect(state.error).toBeNull();
  });

  test('сохраняет загруженные ингредиенты', () => {
    const action = fetchIngredients.fulfilled(mockIngredients, 'requestId');

    const state = ingredientsSlice.reducer(
      {
        ingredients: [],
        isLoading: true,
        error: null,
      },
      action
    );

    expect(state.ingredients).toEqual(mockIngredients);
    expect(state.isLoading).toBe(false);
  });

  test('обрабатывает ошибку загрузки', () => {
    const action = fetchIngredients.rejected(new Error('Ошибка загрузки'), 'requestId');

    const state = ingredientsSlice.reducer(
      {
        ingredients: [],
        isLoading: true,
        error: null,
      },
      action
    );

    expect(state.isLoading).toBe(false);
    expect(state.error).toEqual(action.error);
  });
});
