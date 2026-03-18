'use client'

import { FamilyMember, FamilyFormData } from '@/types/family'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { Checkbox } from '@/components/ui/checkbox'
import { useState, useMemo } from 'react'

interface MemberFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  member: FamilyMember | null
  allMembers: FamilyMember[]
  onSubmit: (data: FamilyFormData) => void
}

// Special value for "None" selection (can't use empty string in Radix Select)
const NONE_VALUE = '__none__'

function getInitialFormData(member: FamilyMember | null): FamilyFormData {
  if (member) {
    return {
      firstName: member.firstName,
      lastName: member.lastName,
      gender: member.gender || '',
      birthDate: member.birthDate || '',
      deathDate: member.deathDate || '',
      photoUrl: member.photoUrl || '',
      notes: member.notes || '',
      isRoot: member.isRoot,
      fatherId: member.fatherId || '',
      motherId: member.motherId || '',
      spouseId: member.spouseId || '',
    }
  }
  return {
    firstName: '',
    lastName: '',
    gender: '',
    birthDate: '',
    deathDate: '',
    photoUrl: '',
    notes: '',
    isRoot: false,
    fatherId: '',
    motherId: '',
    spouseId: '',
  }
}

export default function MemberFormDialog({
  open,
  onOpenChange,
  member,
  allMembers,
  onSubmit,
}: MemberFormDialogProps) {
  const initialData = useMemo(() => getInitialFormData(member), [member])
  const [formData, setFormData] = useState<FamilyFormData>(initialData)

  // Reset form data when dialog opens with new member
  const handleOpenChange = (newOpen: boolean) => {
    if (newOpen) {
      setFormData(getInitialFormData(member))
    }
    onOpenChange(newOpen)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Convert NONE_VALUE back to empty string before submitting
    const submitData = {
      ...formData,
      fatherId: formData.fatherId === NONE_VALUE ? '' : formData.fatherId,
      motherId: formData.motherId === NONE_VALUE ? '' : formData.motherId,
      spouseId: formData.spouseId === NONE_VALUE ? '' : formData.spouseId,
    }
    onSubmit(submitData)
  }

  // Filter members for each selection
  const getFatherOptions = () => {
    return allMembers.filter(m => m.gender === 'male' && m.id !== member?.id)
  }

  const getMotherOptions = () => {
    return allMembers.filter(m => m.gender === 'female' && m.id !== member?.id)
  }

  const getSpouseOptions = () => {
    // Filter opposite gender (traditional family tree view) and exclude self
    const oppositeGender = formData.gender === 'male' ? 'female' : formData.gender === 'female' ? 'male' : null
    return allMembers.filter(m => {
      if (m.id === member?.id) return false
      if (oppositeGender && m.gender !== oppositeGender) return false
      // Exclude if already has a spouse (unless it's the current spouse)
      if (m.spouseId && m.spouseId !== member?.id) return false
      return true
    })
  }

  // Helper to get select value (convert empty string to NONE_VALUE)
  const getSelectValue = (value: string) => value || NONE_VALUE

  // Helper to handle select change (convert NONE_VALUE to empty string)
  const handleSelectChange = (field: keyof FamilyFormData, value: string) => {
    setFormData({ ...formData, [field]: value === NONE_VALUE ? '' : value })
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-[500px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {member ? 'Edit Family Member' : 'Add Family Member'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">First Name *</Label>
              <Input
                id="firstName"
                value={formData.firstName}
                onChange={e =>
                  setFormData({ ...formData, firstName: e.target.value })
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Last Name *</Label>
              <Input
                id="lastName"
                value={formData.lastName}
                onChange={e =>
                  setFormData({ ...formData, lastName: e.target.value })
                }
                required
              />
            </div>
          </div>

          {/* Gender */}
          <div className="space-y-2">
            <Label htmlFor="gender">Gender</Label>
            <Select
              value={formData.gender}
              onValueChange={value => setFormData({ ...formData, gender: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="male">Male</SelectItem>
                <SelectItem value="female">Female</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Birth & Death Dates */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="birthDate">Birth Date</Label>
              <Input
                id="birthDate"
                type="date"
                value={formData.birthDate}
                onChange={e =>
                  setFormData({ ...formData, birthDate: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="deathDate">Death Date</Label>
              <Input
                id="deathDate"
                type="date"
                value={formData.deathDate}
                onChange={e =>
                  setFormData({ ...formData, deathDate: e.target.value })
                }
              />
            </div>
          </div>

          {/* Photo URL */}
          <div className="space-y-2">
            <Label htmlFor="photoUrl">Photo URL</Label>
            <Input
              id="photoUrl"
              type="url"
              placeholder="https://example.com/photo.jpg"
              value={formData.photoUrl}
              onChange={e =>
                setFormData({ ...formData, photoUrl: e.target.value })
              }
            />
          </div>

          {/* Parents */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fatherId">Father</Label>
              <Select
                value={getSelectValue(formData.fatherId)}
                onValueChange={value => handleSelectChange('fatherId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select father" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE_VALUE}>None</SelectItem>
                  {getFatherOptions().map(father => (
                    <SelectItem key={father.id} value={father.id}>
                      {father.firstName} {father.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="motherId">Mother</Label>
              <Select
                value={getSelectValue(formData.motherId)}
                onValueChange={value => handleSelectChange('motherId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select mother" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NONE_VALUE}>None</SelectItem>
                  {getMotherOptions().map(mother => (
                    <SelectItem key={mother.id} value={mother.id}>
                      {mother.firstName} {mother.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Spouse */}
          <div className="space-y-2">
            <Label htmlFor="spouseId">Spouse</Label>
            <Select
              value={getSelectValue(formData.spouseId)}
              onValueChange={value => handleSelectChange('spouseId', value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select spouse" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NONE_VALUE}>None</SelectItem>
                {getSpouseOptions().map(spouse => (
                  <SelectItem key={spouse.id} value={spouse.id}>
                    {spouse.firstName} {spouse.lastName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Is Root */}
          <div className="flex items-center space-x-2">
            <Checkbox
              id="isRoot"
              checked={formData.isRoot}
              onCheckedChange={checked =>
                setFormData({ ...formData, isRoot: checked as boolean })
              }
            />
            <Label htmlFor="isRoot" className="text-sm">
              Mark as root ancestor (display at top of tree)
            </Label>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Additional notes about this family member..."
              value={formData.notes}
              onChange={e => setFormData({ ...formData, notes: e.target.value })}
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              {member ? 'Save Changes' : 'Add Member'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
