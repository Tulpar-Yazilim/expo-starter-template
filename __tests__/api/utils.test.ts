import { toCamelCase, toSnakeCase } from '@/api/common/utils';

describe('key case', () => {
  it('converts nested objects and lists', () => {
    const snake = { user_list: [{ first_name: 'Ada', tag_ids: [1, null] }] };
    const camel = { userList: [{ firstName: 'Ada', tagIds: [1, null] }] };
    expect(toCamelCase(snake)).toEqual(camel);
    expect(toSnakeCase(camel)).toEqual(snake);
  });

  it('leaves other values alone', () => {
    const date = new Date();
    const form = new FormData();
    expect(toSnakeCase(date)).toBe(date);
    expect(toSnakeCase(form)).toBe(form);
    expect(toSnakeCase('{"firstName":1}')).toBe('{"firstName":1}');
  });
});
