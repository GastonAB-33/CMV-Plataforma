import { Role, User } from '../types';
import { BrotherProfile } from '../modules/hermanos/types';
import { FichaBienvenida } from '../modules/primeros-pasos/types';

const GLOBAL_VISIBILITY_ROLES = new Set<Role>([
  Role.DEV,
  Role.SUPERADMIN,
  Role.APOSTOL,
]);

const normalizeText = (value?: string | null): string =>
  String(value ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const CELL_ALIAS_GROUPS: string[][] = [
  ['zaeta', 'saetas'],
  ['alpha y omega', 'alfa y omega'],
  ['maranata', 'maranatha'],
];

const expandCellAliases = (normalizedCell: string): string[] => {
  for (const group of CELL_ALIAS_GROUPS) {
    if (group.includes(normalizedCell)) {
      return group;
    }
  }
  return [normalizedCell];
};

export const hasGlobalVisibility = (role: Role): boolean =>
  GLOBAL_VISIBILITY_ROLES.has(role);

export const resolveUserScopeCells = (user: User): Set<string> => {
  const cells = new Set<string>();
  const addCell = (name?: string) => {
    const normalized = normalizeText(name);
    if (!normalized) return;
    for (const alias of expandCellAliases(normalized)) {
      cells.add(alias);
    }
  };

  addCell(user.primaryCell);
  for (const cell of user.coveredCells ?? []) {
    addCell(cell);
  }
  return cells;
};

export const isCellInUserScope = (user: User, cellName?: string | null): boolean => {
  if (hasGlobalVisibility(user.role)) {
    return true;
  }
  const normalizedCell = normalizeText(cellName);
  if (!normalizedCell) {
    return false;
  }
  const userCells = resolveUserScopeCells(user);
  return expandCellAliases(normalizedCell).some((alias) => userCells.has(alias));
};

export interface BrotherLike {
  id: string;
  name: string;
  email?: string;
  cellName?: string;
  acompananteName?: string;
  acompanamiento?: {
    celulaName?: string;
    acompananteName?: string;
    liderCelulaName?: string;
    pastorName?: string;
  };
  disciples?: string[];
  altar?: {
    realizadoPor?: string[];
  };
}

export const isSelfBrother = (user: User, brother: BrotherLike): boolean => {
  if (user.hermanoId && brother.id === user.hermanoId) {
    return true;
  }
  const userEmail = normalizeText(user.email);
  const brotherEmail = normalizeText(brother.email);
  if (userEmail && brotherEmail && userEmail === brotherEmail) {
    return true;
  }
  const userName = normalizeText(user.name);
  const brotherName = normalizeText(brother.name);
  return Boolean(userName && brotherName && userName === brotherName);
};

export const canViewBrother = (
  user: User,
  brother: BrotherLike,
  selfProfile?: BrotherLike | null,
): boolean => {
  if (hasGlobalVisibility(user.role)) {
    return true;
  }

  // Todo usuario siempre puede verse a sí mismo
  if (isSelfBrother(user, brother)) {
    return true;
  }

  const userName = normalizeText(user.name);
  const brotherCell = brother.acompanamiento?.celulaName ?? brother.cellName;
  const acompanante = normalizeText(
    brother.acompanamiento?.acompananteName ?? brother.acompananteName,
  );
  const liderCelula = normalizeText(brother.acompanamiento?.liderCelulaName);
  const pastorName = normalizeText(brother.acompanamiento?.pastorName);
  const isMentoredByUser = Boolean(userName && acompanante === userName);

  const selfDisciples = new Set(
    (selfProfile?.disciples ?? []).map((d) => normalizeText(d)),
  );
  const isListedDisciple = selfDisciples.has(normalizeText(brother.name));

  const altarMentors =
    'altar' in brother && brother.altar?.realizadoPor
      ? brother.altar.realizadoPor.map((m) => normalizeText(m))
      : [];
  const isAltarMentored = Boolean(userName && altarMentors.includes(userName));

  switch (user.role) {
    case Role.PASTOR:
      return (
        isCellInUserScope(user, brotherCell) ||
        Boolean(userName && pastorName === userName) ||
        isMentoredByUser ||
        isListedDisciple
      );

    case Role.LIDER_RED_CELULAS:
      return (
        isCellInUserScope(user, brotherCell) ||
        Boolean(userName && (liderCelula === userName || pastorName === userName)) ||
        isMentoredByUser ||
        isListedDisciple
      );

    case Role.LIDER_CELULA:
      return (
        isCellInUserScope(user, brotherCell) ||
        Boolean(userName && liderCelula === userName) ||
        isMentoredByUser ||
        isListedDisciple ||
        isAltarMentored
      );

    case Role.DISCIPULO:
    case Role.HERMANO_MAYOR:
      return isMentoredByUser || isListedDisciple || isAltarMentored;

    case Role.HERMANO_NUEVO:
    default:
      return false;
  }
};

export const filterVisibleBrothers = <T extends BrotherLike>(
  user: User,
  brothers: T[],
): T[] => {
  if (hasGlobalVisibility(user.role)) {
    return brothers;
  }
  const selfProfile = brothers.find((b) => isSelfBrother(user, b)) ?? null;
  return brothers.filter((brother) => canViewBrother(user, brother, selfProfile));
};

export const canViewPrimerosPasosFicha = (user: User, ficha: FichaBienvenida): boolean => {
  if (hasGlobalVisibility(user.role)) {
    return true;
  }

  const userName = normalizeText(user.name);
  const derivedToName = normalizeText(ficha.derivadoA?.nombre);
  if (userName && derivedToName && derivedToName === userName) {
    return true;
  }

  switch (user.role) {
    case Role.PASTOR:
    case Role.LIDER_RED_CELULAS:
    case Role.LIDER_CELULA:
      return isCellInUserScope(user, ficha.celulaRecibe);
    default:
      return false;
  }
};
