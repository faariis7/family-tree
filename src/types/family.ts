export interface FamilyMember {
  id: string
  firstName: string
  lastName: string
  gender: string | null
  birthDate: string | null
  deathDate: string | null
  photoUrl: string | null
  notes: string | null
  isRoot: boolean
  fatherId: string | null
  motherId: string | null
  spouseId: string | null
  createdAt: Date
  updatedAt: Date
  father: FamilyMember | null
  mother: FamilyMember | null
  spouse: FamilyMember | null
  childrenAsFather: FamilyMember[]
  childrenAsMother: FamilyMember[]
}

export interface TreeNode {
  member: FamilyMember
  spouse: FamilyMember | null
  children: TreeNode[]
  x: number
  y: number
}

export interface FamilyFormData {
  firstName: string
  lastName: string
  gender: string
  birthDate: string
  deathDate: string
  photoUrl: string
  notes: string
  isRoot: boolean
  fatherId: string
  motherId: string
  spouseId: string
}
