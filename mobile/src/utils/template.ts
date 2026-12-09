export const SAMPLE_VARS: Record<string, string> = {
  name: 'Alex',
  order_id: '#48213',
  amount: 'RM 129.00',
  gate: 'B12',
  flight: 'SW204',
  code: '482913',
};

export function renderTemplate(template: string, vars: Record<string, string> = SAMPLE_VARS): string {
  return template.replace(/\{\{\s*(\w+)\s*\}\}/g, (match, key: string) => vars[key] ?? match);
}