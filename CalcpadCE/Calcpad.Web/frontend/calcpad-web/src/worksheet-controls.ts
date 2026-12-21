/** Reflect calculated input values in the read-only HTML controls of a worksheet. */
export function prepareWorksheetControls(document: Document): void {
  for (const control of document.querySelectorAll<HTMLInputElement | HTMLSelectElement>('select, input')) {
    const targetId = control.getAttribute('name') || control.getAttribute('data-target');
    const target = targetId ? document.getElementById(targetId) : null;
    const values = target ? [...target.querySelectorAll('.eq u')].map(value => value.textContent ?? '') : [];
    if (values.length) {
      const value = values.join(';');
      if (control instanceof HTMLSelectElement) {
        for (const option of control.options) option.toggleAttribute('selected', option.value === value);
      } else if (control.type === 'radio' || control.type === 'checkbox') {
        control.toggleAttribute('checked', control.value === value);
      }
    }
    control.disabled = true;
  }
}
