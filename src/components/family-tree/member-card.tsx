'use client'

import { FamilyMember } from '@/types/family'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import {
  User,
  Calendar,
  Heart,
  Users,
  Edit,
  Trash2,
  X,
  UserCircle,
} from 'lucide-react'

interface MemberCardProps {
  member: FamilyMember
  allMembers: FamilyMember[]
  onEdit: (member: FamilyMember) => void
  onDelete: (id: string) => void
  onClose: () => void
  onSelectMember: (member: FamilyMember) => void
}

export default function MemberCard({
  member,
  allMembers,
  onEdit,
  onDelete,
  onClose,
  onSelectMember,
}: MemberCardProps) {
  const getGenderColor = (gender: string | null) => {
    switch (gender) {
      case 'male':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'female':
        return 'bg-pink-100 text-pink-800 border-pink-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const formatDate = (dateStr: string | null) => {
    if (!dateStr) return 'Unknown'
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    } catch {
      return dateStr
    }
  }

  const getChildren = () => {
    return allMembers.filter(
      m => m.fatherId === member.id || m.motherId === member.id
    )
  }

  const children = getChildren()

  return (
    <Card className="w-full max-w-md shadow-lg">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center ${
                member.gender === 'male'
                  ? 'bg-blue-100'
                  : member.gender === 'female'
                  ? 'bg-pink-100'
                  : 'bg-gray-100'
              }`}
            >
              {member.photoUrl ? (
                <img
                  src={member.photoUrl}
                  alt={member.firstName}
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <UserCircle
                  className={`w-8 h-8 ${
                    member.gender === 'male'
                      ? 'text-blue-500'
                      : member.gender === 'female'
                      ? 'text-pink-500'
                      : 'text-gray-500'
                  }`}
                />
              )}
            </div>
            <div>
              <CardTitle className="text-xl">
                {member.firstName} {member.lastName}
              </CardTitle>
              <div className="flex gap-2 mt-1">
                <Badge variant="outline" className={getGenderColor(member.gender)}>
                  {member.gender || 'Unknown'}
                </Badge>
                {member.isRoot && (
                  <Badge variant="outline" className="bg-amber-100 text-amber-800 border-amber-200">
                    Root
                  </Badge>
                )}
              </div>
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Life Dates */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="w-4 h-4 text-green-500" />
            <span className="text-gray-500">Born:</span>
            <span className="font-medium">{formatDate(member.birthDate)}</span>
          </div>
          {member.deathDate && (
            <div className="flex items-center gap-2 text-sm">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span className="text-gray-500">Passed:</span>
              <span className="font-medium">{formatDate(member.deathDate)}</span>
            </div>
          )}
        </div>

        <Separator />

        {/* Spouse */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Heart className="w-4 h-4 text-red-400" />
            <span className="text-sm font-medium text-gray-700">Spouse</span>
          </div>
          {member.spouse ? (
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start"
              onClick={() => onSelectMember(member.spouse!)}
            >
              {member.spouse.firstName} {member.spouse.lastName}
            </Button>
          ) : (
            <p className="text-sm text-gray-400">No spouse recorded</p>
          )}
        </div>

        <Separator />

        {/* Parents */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-purple-500" />
            <span className="text-sm font-medium text-gray-700">Parents</span>
          </div>
          <div className="space-y-2">
            {member.father ? (
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start"
                onClick={() => onSelectMember(member.father!)}
              >
                <User className="w-3 h-3 mr-2 text-blue-500" />
                {member.father.firstName} {member.father.lastName} (Father)
              </Button>
            ) : (
              <p className="text-sm text-gray-400">Father not recorded</p>
            )}
            {member.mother ? (
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start"
                onClick={() => onSelectMember(member.mother!)}
              >
                <User className="w-3 h-3 mr-2 text-pink-500" />
                {member.mother.firstName} {member.mother.lastName} (Mother)
              </Button>
            ) : null}
          </div>
        </div>

        <Separator />

        {/* Children */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-teal-500" />
            <span className="text-sm font-medium text-gray-700">
              Children ({children.length})
            </span>
          </div>
          {children.length > 0 ? (
            <div className="max-h-32 overflow-y-auto space-y-2">
              {children.map(child => (
                <Button
                  key={child.id}
                  variant="outline"
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => onSelectMember(child)}
                >
                  <User className="w-3 h-3 mr-2 text-teal-500" />
                  {child.firstName} {child.lastName}
                </Button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400">No children recorded</p>
          )}
        </div>

        {/* Notes */}
        {member.notes && (
          <>
            <Separator />
            <div>
              <span className="text-sm font-medium text-gray-700">Notes</span>
              <p className="text-sm text-gray-600 mt-1">{member.notes}</p>
            </div>
          </>
        )}

        {/* Actions */}
        <Separator />
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={() => onEdit(member)}>
            <Edit className="w-4 h-4 mr-2" />
            Edit
          </Button>
          <Button
            variant="outline"
            className="flex-1 text-red-600 hover:text-red-700 hover:bg-red-50"
            onClick={() => onDelete(member.id)}
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
