import Card from '../components/Card';
import PrimaryButton from '../components/PrimaryButton';
import Avatar from '../components/Avatar';
import { useTranslation } from '../hooks/useTranslation';
import type { Animal } from '../components/Avatar';

export type Role = 'teacher' | 'student';

/** 처음에는 모두 개구리로 시작한다. XP가 아니라 별을 모으면 상점에서 바꿀 수 있다. */
const STARTER_ANIMAL: Animal = 'frog';

export default function RoleSelect({ onSelect }: { onSelect: (role: Role, animal: Animal) => void }) {
  const { t } = useTranslation();

  return (
    <Card>
      <h1>{t('role.title')}</h1>
      <p>{t('role.starter')}</p>
      <p>{t('role.shopHint')}</p>
      <div>
        <Avatar animal={STARTER_ANIMAL} size={44} />
      </div>
      <PrimaryButton pulse onClick={() => onSelect('teacher', STARTER_ANIMAL)}>{t('role.teacher')}</PrimaryButton>
      <div style={{ height: 12 }} />
      <PrimaryButton pulse onClick={() => onSelect('student', STARTER_ANIMAL)}>{t('role.student')}</PrimaryButton>
    </Card>
  );
}
