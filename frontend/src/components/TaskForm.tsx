import { useState } from 'react';
import type { ReactNode, SubmitEvent } from 'react';
import { isHttpUrl } from '../lib/url';
import type { TodoInput } from '../types/todo';
import Field from './Field';
import { LinkIcon, TextIcon } from './Icons';

const MAX_LENGTH = 255; // same limit as TaskRequest.java

type Errors = Partial<Record<keyof TodoInput, string>>;

function validate({ title, url }: TodoInput): Errors {
  const errors: Errors = {};
  if (!title) errors.title = 'Task title is required!';
  if (!url) errors.url = 'Task URL is required!';
  else if (!isHttpUrl(url)) errors.url = 'Enter a URL that starts with http:// or https://';
  return errors;
}

interface Props {
  initial?: TodoInput;
  disabled?: boolean;
  resetOnSuccess?: boolean;
  /** Resolves to true when the task was saved */
  onSubmit: (input: TodoInput) => Promise<boolean>;
  /** Renders the buttons */
  children: (busy: boolean) => ReactNode;
}

const EMPTY: TodoInput = { title: '', url: '' };

export default function TaskForm({ initial = EMPTY, disabled = false, resetOnSuccess = false, onSubmit, children }: Props) {
  const [values, setValues] = useState<TodoInput>({ title: initial.title, url: initial.url });
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  const change = (name: keyof TodoInput) => (value: string) => {
    setValues((v) => ({ ...v, [name]: value }));
    setErrors((e) => ({ ...e, [name]: undefined }));
  };

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (saving || disabled) return;
    const input = { title: values.title.trim(), url: values.url.trim() };
    const found = validate(input);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    setSaving(true);
    const saved = await onSubmit(input);
    setSaving(false);
    if (saved && resetOnSuccess) setValues(EMPTY);
  };

  return (
    <form noValidate autoComplete="off" onSubmit={handleSubmit}>
      <Field label="Task Title" icon={<TextIcon />} placeholder="Write the release notes" disabled={disabled} maxLength={MAX_LENGTH}
        value={values.title} error={errors.title} onChange={change('title')} />
      <Field label="Task URL" icon={<LinkIcon />} placeholder="https://" type="url" disabled={disabled} maxLength={MAX_LENGTH}
        value={values.url} error={errors.url} onChange={change('url')} />
      {children(saving || disabled)}
    </form>
  );
}
