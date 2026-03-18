import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch a single family member by ID
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const member = await db.familyMember.findUnique({
      where: { id },
      include: {
        father: true,
        mother: true,
        spouse: true,
        childrenAsFather: true,
        childrenAsMother: true,
      },
    })

    if (!member) {
      return NextResponse.json({ error: 'Member not found' }, { status: 404 })
    }

    return NextResponse.json(member)
  } catch (error) {
    console.error('Error fetching member:', error)
    return NextResponse.json({ error: 'Failed to fetch member' }, { status: 500 })
  }
}

// PUT - Update a family member
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const {
      firstName,
      lastName,
      gender,
      birthDate,
      deathDate,
      photoUrl,
      notes,
      isRoot,
      fatherId,
      motherId,
      spouseId,
    } = body

    const member = await db.familyMember.update({
      where: { id },
      data: {
        firstName,
        lastName,
        gender: gender || null,
        birthDate: birthDate || null,
        deathDate: deathDate || null,
        photoUrl: photoUrl || null,
        notes: notes || null,
        isRoot: isRoot || false,
        fatherId: fatherId || null,
        motherId: motherId || null,
        spouseId: spouseId || null,
      },
      include: {
        father: true,
        mother: true,
        spouse: true,
        childrenAsFather: true,
        childrenAsMother: true,
      },
    })

    return NextResponse.json(member)
  } catch (error) {
    console.error('Error updating member:', error)
    return NextResponse.json({ error: 'Failed to update member' }, { status: 500 })
  }
}

// DELETE - Delete a family member
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params

    // First, remove this member as parent from children
    await db.familyMember.updateMany({
      where: { fatherId: id },
      data: { fatherId: null },
    })
    await db.familyMember.updateMany({
      where: { motherId: id },
      data: { motherId: null },
    })

    // Remove this member as spouse
    await db.familyMember.updateMany({
      where: { spouseId: id },
      data: { spouseId: null },
    })

    // Now delete the member
    await db.familyMember.delete({
      where: { id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting member:', error)
    return NextResponse.json({ error: 'Failed to delete member' }, { status: 500 })
  }
}
