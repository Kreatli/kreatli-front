import { SKILL_LABELS_FOR_PROFESSIONAL } from '../constants/skills';
import { Public } from '../typings/public';
import { User } from '../typings/user';

export const getUserSkills = (user: User.ShortInfo | Public.Professional) => {
  return user.role === 'creator'
    ? (user.youtube?.topics ?? []).join(' • ')
    : user.skills.map((skill) => SKILL_LABELS_FOR_PROFESSIONAL[skill]).join(' ');
};

export const getUserShortDescription = (user: User.ShortInfo) => {
  return user.role === 'creator'
    ? [user.youtube?.customUrl, getUserSkills(user)].filter(Boolean).join(' | ')
    : getUserSkills(user);
};
