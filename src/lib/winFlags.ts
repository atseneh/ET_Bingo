export interface WinFlags {
  checkRows: boolean;
  checkColumns: boolean;
  checkDiagonals: boolean;
  checkCorners: boolean;
  checkMiddle: boolean;
}

export const WIN_FLAGS: WinFlags = {
  checkRows: true,
  checkColumns: true,
  checkDiagonals: true,
  checkCorners: false,
  checkMiddle: false,
};

export function setWinFlags(flags: Partial<WinFlags>) {
  Object.assign(WIN_FLAGS, flags);
}
