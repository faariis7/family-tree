import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'

// GET - Fetch all family members
export async function GET() {
  try {
    const members = await db.familyMember.findMany({
      include: {
        father: true,
        mother: true,
        spouse: true,
        childrenAsFather: true,
        childrenAsMother: true,
      },
      orderBy: { createdAt: 'asc' },
    })
    return NextResponse.json(members)
  } catch (error) {
    console.error('Error fetching members:', error)
    return NextResponse.json({ error: 'Failed to fetch members' }, { status: 500 })
  }
}

// POST - Create a new family member
export async function POST(request: NextRequest) {
  try {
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

    if (!firstName || !lastName) {
      return NextResponse.json({ error: 'First name and last name are required' }, { status: 400 })
    }

    const member = await db.familyMember.create({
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

    return NextResponse.json(member, { status: 201 })
  } catch (error) {
    console.error('Error creating member:', error)
    return NextResponse.json({ error: 'Failed to create member' }, { status: 500 })
  }
}
