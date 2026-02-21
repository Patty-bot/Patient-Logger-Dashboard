import { PrismaClient, Sex, SymptomType } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const existingCount = await prisma.patient.count();
  if (existingCount > 0) {
    return;
  }

  const patient = await prisma.patient.create({
    data: {
      name: "Jane Doe",
      age: 34,
      sex: Sex.FEMALE,
      contactInfo: "jane.doe@example.com"
    }
  });

  const now = new Date();
  const daysAgo = (n: number) => {
    const d = new Date(now);
    d.setDate(d.getDate() - n);
    return d;
  };

  await prisma.symptomEntry.createMany({
    data: [
      {
        patientId: patient.id,
        type: SymptomType.BREAST_PAIN,
        severity: 2,
        occurredAt: daysAgo(13),
        notes: "Mild discomfort after exercise"
      },
      {
        patientId: patient.id,
        type: SymptomType.BREAST_PAIN,
        severity: 3,
        occurredAt: daysAgo(6),
        notes: "Pain increased over the week"
      },
      {
        patientId: patient.id,
        type: SymptomType.LUMP_DETECTED,
        severity: 4,
        occurredAt: daysAgo(4),
        notes: "Small lump near left side"
      },
      {
        patientId: patient.id,
        type: SymptomType.FATIGUE,
        severity: 4,
        occurredAt: daysAgo(2),
        notes: "Persistent fatigue"
      },
      {
        patientId: patient.id,
        type: SymptomType.SKIN_CHANGES,
        severity: 5,
        occurredAt: daysAgo(1),
        notes: "Visible skin dimpling"
      }
    ]
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
