import type {BookableProductGroup} from '@kismet-tech/sdk/server';
export type Line = BookableProductGroup & {line:{id:string;type:string}};
export function isLine(group:BookableProductGroup & {line?: {id:string;type:string}}):group is Line {
  return group.line?.id === group.id && ['DESTINATION','THEME'].includes(group.line.type);
}
