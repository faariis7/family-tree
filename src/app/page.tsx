'use client'

import { useState, useEffect, useCallback } from 'react'
import { FamilyMember, FamilyFormData } from '@/types/family'
import FamilyTreeVisualization from '@/components/family-tree/family-tree-visualization'
import MemberCard from '@/components/family-tree/member-card'
import MemberFormDialog from '@/components/family-tree/member-form-dialog'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import {
  Plus,
  Users,
  Heart,
  LayoutGrid,
  GitBranch,
  UserCircle,
  Loader2,
} from 'lucide-react'
import { toast } from 'sonner'

export default function Home() {
  const [members, setMembers] = useState<FamilyMember[]>([])
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingMember, setEditingMember] = useState<FamilyMember | null>(null)
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('tree')

  // Fetch members
  const fetchMembers = useCallback(async () => {
    try {
      const response = await fetch('/api/members')
      if (!response.ok) throw new Error('Failed to fetch members')
      const data = await response.json()
      setMembers(data)
    } catch (error) {
      console.error('Error fetching members:', error)
      toast.error('Failed to load family members')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchMembers()
  }, [fetchMembers])

  // Add or update member
  const handleSubmit = async (data: FamilyFormData) => {
    try {
      const url = editingMember
        ? `/api/members/${editingMember.id}`
        : '/api/members'
      const method = editingMember ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })

      if (!response.ok) throw new Error('Failed to save member')

      toast.success(
        editingMember
          ? 'Family member updated successfully'
          : 'Family member added successfully'
      )

      setIsFormOpen(false)
      setEditingMember(null)
      fetchMembers()
    } catch (error) {
      console.error('Error saving member:', error)
      toast.error('Failed to save family member')
    }
  }

  // Delete member
  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/members/${id}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Failed to delete member')

      toast.success('Family member deleted successfully')
      setDeleteConfirm(null)
      setSelectedMember(null)
      fetchMembers()
    } catch (error) {
      console.error('Error deleting member:', error)
      toast.error('Failed to delete family member')
    }
  }

  // Open edit dialog
  const handleEdit = (member: FamilyMember) => {
    setEditingMember(member)
    setIsFormOpen(true)
  }

  // Open add dialog
  const handleAdd = () => {
    setEditingMember(null)
    setIsFormOpen(true)
  }

  // Get gender color for list view
  const getGenderColor = (gender: string | null) => {
    switch (gender) {
      case 'male':
        return 'bg-blue-100 text-blue-800'
      case 'female':
        return 'bg-pink-100 text-pink-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  // Calculate stats
  const stats = {
    total: members.length,
    male: members.filter(m => m.gender === 'male').length,
    female: members.filter(m => m.gender === 'female').length,
    roots: members.filter(m => m.isRoot).length,
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Family Tree</h1>
                <p className="text-sm text-gray-500">Manage your family heritage</p>
              </div>
            </div>
            <Button onClick={handleAdd} className="gap-2">
              <Plus className="w-4 h-4" />
              Add Member
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {isLoading ? (
          <div className="flex items-center justify-center h-96">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <Card>
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-emerald-500" />
                    <span className="text-2xl font-bold">{stats.total}</span>
                  </div>
                  <p className="text-sm text-gray-500">Total Members</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2">
                    <UserCircle className="w-5 h-5 text-blue-500" />
                    <span className="text-2xl font-bold">{stats.male}</span>
                  </div>
                  <p className="text-sm text-gray-500">Male</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2">
                    <UserCircle className="w-5 h-5 text-pink-500" />
                    <span className="text-2xl font-bold">{stats.female}</span>
                  </div>
                  <p className="text-sm text-gray-500">Female</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="pt-4">
                  <div className="flex items-center gap-2">
                    <GitBranch className="w-5 h-5 text-amber-500" />
                    <span className="text-2xl font-bold">{stats.roots}</span>
                  </div>
                  <p className="text-sm text-gray-500">Root Ancestors</p>
                </CardContent>
              </Card>
            </div>

            {/* Tabs */}
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
              <TabsList className="grid w-full grid-cols-2 max-w-md">
                <TabsTrigger value="tree" className="gap-2">
                  <GitBranch className="w-4 h-4" />
                  Tree View
                </TabsTrigger>
                <TabsTrigger value="list" className="gap-2">
                  <LayoutGrid className="w-4 h-4" />
                  List View
                </TabsTrigger>
              </TabsList>

              {/* Tree View */}
              <TabsContent value="tree" className="space-y-4">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div className="lg:col-span-2">
                    <Card>
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg">Family Tree</CardTitle>
                      </CardHeader>
                      <CardContent className="p-2">
                        <div className="h-[500px]">
                          <FamilyTreeVisualization
                            members={members}
                            selectedMember={selectedMember}
                            onSelectMember={setSelectedMember}
                          />
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Member Details */}
                  <div className="lg:col-span-1">
                    {selectedMember ? (
                      <MemberCard
                        member={selectedMember}
                        allMembers={members}
                        onEdit={handleEdit}
                        onDelete={id => setDeleteConfirm(id)}
                        onClose={() => setSelectedMember(null)}
                        onSelectMember={setSelectedMember}
                      />
                    ) : (
                      <Card className="h-full flex items-center justify-center min-h-[400px]">
                        <CardContent className="text-center text-gray-500">
                          <UserCircle className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                          <p className="text-lg font-medium">No member selected</p>
                          <p className="text-sm">Click on a family member to view details</p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </div>
              </TabsContent>

              {/* List View */}
              <TabsContent value="list">
                <Card>
                  <CardHeader>
                    <CardTitle>All Family Members</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {members.length === 0 ? (
                      <div className="text-center py-12 text-gray-500">
                        <Users className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p className="text-lg font-medium">No family members yet</p>
                        <p className="text-sm mb-4">Add your first family member to start building your tree</p>
                        <Button onClick={handleAdd}>
                          <Plus className="w-4 h-4 mr-2" />
                          Add First Member
                        </Button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {members.map(member => (
                          <Card
                            key={member.id}
                            className="cursor-pointer hover:shadow-md transition-shadow"
                            onClick={() => {
                              setSelectedMember(member)
                              setActiveTab('tree')
                            }}
                          >
                            <CardContent className="pt-4">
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
                                <div className="flex-1 min-w-0">
                                  <p className="font-medium truncate">
                                    {member.firstName} {member.lastName}
                                  </p>
                                  <div className="flex gap-2 mt-1">
                                    <Badge className={getGenderColor(member.gender)}>
                                      {member.gender || 'Unknown'}
                                    </Badge>
                                    {member.isRoot && (
                                      <Badge className="bg-amber-100 text-amber-800">
                                        Root
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </>
        )}
      </main>

      {/* Add/Edit Dialog */}
      <MemberFormDialog
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
        member={editingMember}
        allMembers={members}
        onSubmit={handleSubmit}
      />

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteConfirm} onOpenChange={() => setDeleteConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Family Member</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this family member? This action cannot be undone.
              Their relationships will be removed from other family members.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700"
              onClick={() => deleteConfirm && handleDelete(deleteConfirm)}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
