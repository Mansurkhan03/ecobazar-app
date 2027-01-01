export function categoryQuery(id: number | undefined, name: string) {
  return id ? { categoryId: String(id) } : { category: name };
}
