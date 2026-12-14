import { FormEvent, useState } from 'react';
import { ApiGroups } from 'common/api';
import { IInstitutionSubjectBrief } from 'common/models';
import { Box, Flex } from 'components';

interface Props {
  facultyId: string;
  groupId: string;
  subjects: IInstitutionSubjectBrief[];
}

export function AssignmentForm({ facultyId, groupId, subjects }: Props) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const deadline = new Date(String(data.get('deadline')));
    const description = String(data.get('description')).trim();
    const attachments = String(data.get('attachments')).split(/\s+/).filter(Boolean);
    if (!description || deadline.getTime() <= Date.now()) {
      setMessage('Введите описание и укажите будущий дедлайн.');
      return;
    }
    if (attachments.length > 5 || attachments.some(url => !/^https:\/\/\S+$/i.test(url) || url.length > 1000)) {
      setMessage('Можно добавить до пяти HTTPS-ссылок длиной до 1000 символов.');
      return;
    }
    setBusy(true);
    try {
      await ApiGroups.getInstance().publishAssignment(facultyId, groupId, {
        subjectId: String(data.get('subject')), description, deadline: deadline.toISOString(), attachments,
      });
      form.reset();
      setMessage('Задание опубликовано.');
    } catch {
      setMessage('Не удалось опубликовать задание. Проверьте данные и повторите попытку.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Box padding={20}>
      <h3>Домашнее задание</h3>
      {subjects.length === 0 ? <p>У группы пока нет дисциплин.</p> : (
        <form onSubmit={publish}>
          <Flex direction='column' gap={10}>
            <label>Дисциплина <select name='subject' required>
              {subjects.map(subject => <option key={subject.id} value={subject.id}>{subject.title}</option>)}
            </select></label>
            <label>Описание <textarea name='description' maxLength={2000} required /></label>
            <label>Дедлайн по местному времени <input type='datetime-local' name='deadline' required /></label>
            <label>Ссылки на материалы, по одной на строку <textarea name='attachments' /></label>
            <button type='submit' disabled={busy}>Опубликовать</button>
            <span role='status'>{message}</span>
          </Flex>
        </form>
      )}
    </Box>
  );
}
