export type AvatarOption = {

  id: string
  emoji: string
  label: string

}

export const avatars: AvatarOption[] = [

  { id: 'fox', emoji: '🦊', label: 'Lis' },
  { id: 'panda', emoji: '🐼', label: 'Panda' },
  { id: 'koala', emoji: '🐨', label: 'Koala' },
  { id: 'tiger', emoji: '🐯', label: 'Tygrys' },
  { id: 'lion', emoji: '🦁', label: 'Lew' },
  { id: 'frog', emoji: '🐸', label: 'Żaba' },
  { id: 'octopus', emoji: '🐙', label: 'Ośmiornica' },
  { id: 'owl', emoji: '🦉', label: 'Sowa' },
  { id: 'penguin', emoji: '🐧', label: 'Pingwin' },
  { id: 'whale', emoji: '🐳', label: 'Wieloryb' },
  { id: 'unicorn', emoji: '🦄', label: 'Jednorożec' },
  { id: 'bee', emoji: '🐝', label: 'Pszczoła' },

]

export function getAvatar(id: string | null | undefined) {

  return avatars.find((avatar) => avatar.id === id) ?? avatars[0]

}