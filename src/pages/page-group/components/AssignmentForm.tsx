import { FormEvent, useState } from 'react';
import { ApiGroups } from 'common/api';
import { IInstitutionSubjectBrief } from 'common/models';
import { Box, Button, Flex, Header, Message, Select } from 'components';
import './assignment-form.scss';

interface Props {
  facultyId: string;
  groupId: string;
  subjects: IInstitutionSubjectBrief[];
}

export function AssignmentForm({ facultyId, groupId, subjects }: Props) {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  async function publish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const deadline = new Date(String(data.get('deadline')));
    const description = String(data.get('description')).trim();
    const attachments = String(data.get('attachments')).split(/\s+/).filter(Boolean);
    if (!description || deadline.getTime() <= Date.now()) {
      setFeedback({ type: 'error', text: 'Введите описание и укажите будущий дедлайн.' });
      return;
    }
    if (attachments.length > 5 || attachments.some(url => !/^https:\/\/\S+$/i.test(url) || url.length > 1000)) {
      setFeedback({ type: 'error', text: 'Можно добавить до пяти HTTPS-ссылок длиной до 1000 символов.' });
      return;
    }
    setBusy(true);
    try {
      await ApiGroups.getInstance().publishAssignment(facultyId, groupId, {
        subjectId: String(data.get('subject')), description, deadline: deadline.toISOString(), attachments,
      });
      form.reset();
      setFeedback({ type: 'success', text: 'Задание опубликовано.' });
    } catch {
      setFeedback({ type: 'error', text: 'Не удалось опубликовать задание. Проверьте данные и повторите попытку.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <Box padding={20}>
      <Flex direction='column' gap={20}>
        <Header>Домашнее задание</Header>
        {subjects.length === 0 ? <Message type='info'>У группы пока нет дисциплин.</Message> : (
          <form className='assignment-form' onSubmit={publish} onChange={() => setFeedback(null)}>
            <fieldset disabled={busy}>
              <div className='assignment-form__row'>
                <Select name='subject' label='Дисциплина'>
                  {subjects.map(subject => <option key={subject.id} value={subject.id}>{subject.title}</option>)}
                </Select>
                <label className='assignment-form__field'>
                  Дедлайн по местному времени
                  <input type='datetime-local' name='deadline' required />
                </label>
              </div>
              <label className='assignment-form__field'>
                Описание задания
                <textarea name='description' rows={4} maxLength={2000} required />
              </label>
              <label className='assignment-form__field'>
                Ссылки на материалы (необязательно)
                <textarea name='attachments' rows={2} placeholder='До пяти HTTPS-ссылок, по одной на строку' />
              </label>
              <div className='assignment-form__actions'>
                <Button disabled={busy}>{busy ? 'Публикация…' : 'Опубликовать задание'}</Button>
              </div>
            </fieldset>
            <div role='status'>
              {feedback && <Message type={feedback.type}>{feedback.text}</Message>}
            </div>
          </form>
        )}
      </Flex>
    </Box>
  );
}
