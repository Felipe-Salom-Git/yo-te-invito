import { PrismaClient, UserRole, TicketStatus } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

/**
 * Seed Database
 * Creates demo users, events, tandas, and tickets
 */

async function main() {
    console.log('🌱 Starting database seed...\n');

    // Clear existing data (optional - comment out if you want to keep existing data)
    console.log('🗑️  Cleaning existing data...');
    await prisma.ledgerEntry.deleteMany();
    await prisma.scanLog.deleteMany();
    await prisma.resaleListing.deleteMany();
    await prisma.auditLog.deleteMany();
    await prisma.stockHold.deleteMany();
    await prisma.payment.deleteMany();
    await prisma.ticket.deleteMany();
    await prisma.order.deleteMany();
    await prisma.tanda.deleteMany();
    await prisma.event.deleteMany();
    await prisma.user.deleteMany();

    // Hash password for all demo users
    const password = await bcrypt.hash('demo1234', 10);

    // ============================================
    // CREATE USERS
    // ============================================
    console.log('👥 Creating users...');

    const admin = await prisma.user.create({
        data: {
            email: 'admin@yoteinvito.test',
            password,
            firstName: 'Admin',
            lastName: 'Sistema',
            dni: '12345678',
            phone: '+54911123456',
            role: UserRole.ADMIN,
            isActive: true,
        },
    });

    const productora = await prisma.user.create({
        data: {
            email: 'productora@yoteinvito.test',
            password,
            firstName: 'María',
            lastName: 'Productora',
            dni: '23456789',
            phone: '+54911234567',
            role: UserRole.PRODUCTORA,
            isActive: true,
        },
    });

    const rrpp = await prisma.user.create({
        data: {
            email: 'rrpp@yoteinvito.test',
            password,
            firstName: 'Carlos',
            lastName: 'RRPP',
            dni: '34567890',
            phone: '+54911345678',
            role: UserRole.RRPP,
            isActive: true,
        },
    });

    const scanner = await prisma.user.create({
        data: {
            email: 'scanner@yoteinvito.test',
            password,
            firstName: 'Juan',
            lastName: 'Scanner',
            dni: '45678901',
            phone: '+54911456789',
            role: UserRole.SCANNER,
            isActive: true,
        },
    });

    const user = await prisma.user.create({
        data: {
            email: 'user@yoteinvito.test',
            password,
            firstName: 'Ana',
            lastName: 'Usuario',
            dni: '56789012',
            phone: '+54911567890',
            role: UserRole.USER,
            isActive: true,
        },
    });

    console.log(`✅ Created ${5} users\n`);

    // ============================================
    // CREATE EVENTS
    // ============================================
    console.log('🎉 Creating events...');

    const events = await Promise.all([
        // Event 1: Concert
        prisma.event.create({
            data: {
                name: 'Fiesta Electrónica 2026',
                description:
                    'La mejor fiesta electrónica del año con los mejores DJs internacionales. Una experiencia única con producción de primer nivel.',
                venue: 'Club Niceto',
                address: 'Niceto Vega 5510',
                city: 'Buenos Aires',
                province: 'CABA',
                country: 'Argentina',
                startDate: new Date('2026-03-15T23:00:00'),
                endDate: new Date('2026-03-16T06:00:00'),
                imageUrl: 'https://picsum.photos/seed/event1/800/600',
                bannerUrl: 'https://picsum.photos/seed/banner1/1200/400',
                isActive: true,
                isPublished: true,
                capacity: 1000,
                minAge: 18,
                createdById: productora.id,
            },
        }),

        // Event 2: Theater
        prisma.event.create({
            data: {
                name: 'Stand Up Comedy Night',
                description:
                    'Una noche de risas con los mejores comediantes del país. Humor inteligente y entretenimiento garantizado.',
                venue: 'Teatro Colón',
                address: 'Cerrito 628',
                city: 'Buenos Aires',
                province: 'CABA',
                country: 'Argentina',
                startDate: new Date('2026-04-20T21:00:00'),
                endDate: new Date('2026-04-20T23:30:00'),
                imageUrl: 'https://picsum.photos/seed/event2/800/600',
                bannerUrl: 'https://picsum.photos/seed/banner2/1200/400',
                isActive: true,
                isPublished: true,
                capacity: 500,
                minAge: 16,
                createdById: productora.id,
            },
        }),

        // Event 3: Festival
        prisma.event.create({
            data: {
                name: 'Festival de Rock Argentino',
                description:
                    'Dos días de puro rock nacional con las bandas más importantes del momento. Un festival imperdible.',
                venue: 'Estadio Obras',
                address: 'Av. del Libertador 7395',
                city: 'Buenos Aires',
                province: 'CABA',
                country: 'Argentina',
                startDate: new Date('2026-05-10T18:00:00'),
                endDate: new Date('2026-05-11T23:00:00'),
                imageUrl: 'https://picsum.photos/seed/event3/800/600',
                bannerUrl: 'https://picsum.photos/seed/banner3/1200/400',
                isActive: true,
                isPublished: true,
                capacity: 3000,
                minAge: 18,
                createdById: productora.id,
            },
        }),

        // Event 4: Business Conference
        prisma.event.create({
            data: {
                name: 'Tech Summit Argentina 2026',
                description:
                    'Conferencia de tecnología con speakers internacionales. Networking, charlas inspiradoras y las últimas tendencias tech.',
                venue: 'Centro de Convenciones',
                address: 'Av. Figueroa Alcorta 2263',
                city: 'Buenos Aires',
                province: 'CABA',
                country: 'Argentina',
                startDate: new Date('2026-06-05T09:00:00'),
                endDate: new Date('2026-06-06T18:00:00'),
                imageUrl: 'https://picsum.photos/seed/event4/800/600',
                bannerUrl: 'https://picsum.photos/seed/banner4/1200/400',
                isActive: true,
                isPublished: true,
                capacity: 800,
                minAge: 18,
                createdById: admin.id,
            },
        }),

        // Event 5: Sports
        prisma.event.create({
            data: {
                name: 'Maratón de Buenos Aires',
                description:
                    'La maratón más importante de Argentina. 42km de recorrido por los lugares más emblemáticos de la ciudad.',
                venue: 'Av. 9 de Julio',
                address: 'Av. 9 de Julio y Av. de Mayo',
                city: 'Buenos Aires',
                province: 'CABA',
                country: 'Argentina',
                startDate: new Date('2026-09-15T08:00:00'),
                endDate: new Date('2026-09-15T14:00:00'),
                imageUrl: 'https://picsum.photos/seed/event5/800/600',
                bannerUrl: 'https://picsum.photos/seed/banner5/1200/400',
                isActive: true,
                isPublished: true,
                capacity: 5000,
                minAge: 16,
                createdById: admin.id,
            },
        }),

        // Event 6: Cultural
        prisma.event.create({
            data: {
                name: 'Feria del Libro',
                description:
                    'La Feria del Libro más grande de América Latina. Presentaciones, charlas, y miles de títulos disponibles.',
                venue: 'La Rural',
                address: 'Av. Sarmiento 2704',
                city: 'Buenos Aires',
                province: 'CABA',
                country: 'Argentina',
                startDate: new Date('2026-10-01T10:00:00'),
                endDate: new Date('2026-10-20T22:00:00'),
                imageUrl: 'https://picsum.photos/seed/event6/800/600',
                bannerUrl: 'https://picsum.photos/seed/banner6/1200/400',
                isActive: true,
                isPublished: true,
                capacity: 10000,
                minAge: 0,
                createdById: productora.id,
            },
        }),
    ]);

    console.log(`✅ Created ${events.length} events\n`);

    // ============================================
    // CREATE TANDAS
    // ============================================
    console.log('🎫 Creating tandas...');

    let tandasCount = 0;

    for (const event of events) {
        // Create 2-3 tandas per event
        const tandas = await Promise.all([
            // Preventa
            prisma.tanda.create({
                data: {
                    eventId: event.id,
                    name: 'Preventa',
                    description: 'Entrada anticipada con descuento especial',
                    price: 5000,
                    currency: 'ARS',
                    capacity: Math.floor(event.capacity! * 0.3),
                    available: Math.floor(event.capacity! * 0.3),
                    saleStart: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
                    saleEnd: new Date(event.startDate.getTime() - 7 * 24 * 60 * 60 * 1000), // 7 days before event
                    isActive: true,
                    order: 1,
                },
            }),
            // General
            prisma.tanda.create({
                data: {
                    eventId: event.id,
                    name: 'General',
                    description: 'Entrada general al evento',
                    price: 8000,
                    currency: 'ARS',
                    capacity: Math.floor(event.capacity! * 0.5),
                    available: Math.floor(event.capacity! * 0.5),
                    saleStart: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000), // 20 days ago
                    saleEnd: new Date(event.startDate),
                    isActive: true,
                    order: 2,
                },
            }),
            // VIP
            prisma.tanda.create({
                data: {
                    eventId: event.id,
                    name: 'VIP',
                    description: 'Acceso VIP con beneficios exclusivos',
                    price: 15000,
                    currency: 'ARS',
                    capacity: Math.floor(event.capacity! * 0.2),
                    available: Math.floor(event.capacity! * 0.2),
                    saleStart: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000), // 25 days ago
                    saleEnd: new Date(event.startDate),
                    isActive: true,
                    order: 3,
                },
            }),
        ]);

        tandasCount += tandas.length;

        // Create some tickets for each tanda
        for (const tanda of tandas) {
            const ticketsToCreate = Math.min(5, tanda.capacity); // Create 5 tickets or less

            for (let i = 0; i < ticketsToCreate; i++) {
                await prisma.ticket.create({
                    data: {
                        eventId: event.id,
                        tandaId: tanda.id,
                        ownerId: i % 2 === 0 ? user.id : null, // Assign some to user
                        code: `TKT-${event.id.substring(0, 8)}-${tanda.id.substring(0, 8)}-${i + 1}`,
                        qrData: `${event.id}:${tanda.id}:${Date.now()}:${i}`,
                        status: i % 3 === 0 ? TicketStatus.ACTIVO : TicketStatus.EMITIDO,
                        price: tanda.price,
                        currency: tanda.currency,
                        holderName: i % 2 === 0 ? `${user.firstName} ${user.lastName}` : null,
                        holderDni: i % 2 === 0 ? user.dni : null,
                        holderEmail: i % 2 === 0 ? user.email : null,
                        isTransferable: true,
                        metadata: {
                            tandaName: tanda.name,
                            eventName: event.name,
                        },
                    },
                });
            }
        }
    }

    console.log(`✅ Created ${tandasCount} tandas\n`);

    // ============================================
    // CREATE SAMPLE DATA
    // ============================================
    console.log('📦 Creating sample orders and tickets...');

    // Create a sample order for the user
    const sampleOrder = await prisma.order.create({
        data: {
            userId: user.id,
            orderNumber: `ORD-${Date.now()}`,
            status: 'CONFIRMED',
            subtotal: 16000,
            fees: 1600,
            total: 17600,
            currency: 'ARS',
            expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 hours
        },
    });

    // Create payment for the order
    await prisma.payment.create({
        data: {
            orderId: sampleOrder.id,
            paymentMethod: 'mercadopago',
            externalId: `MP-${Date.now()}`,
            status: 'APPROVED',
            amount: 17600,
            currency: 'ARS',
            payerEmail: user.email,
            payerName: `${user.firstName} ${user.lastName}`,
            payerDni: user.dni,
            paidAt: new Date(),
            metadata: {
                gateway: 'mercadopago',
                method: 'credit_card',
            },
        },
    });

    // Update some tickets to belong to this order
    const ticketsToUpdate = await prisma.ticket.findMany({
        where: {
            ownerId: user.id,
            status: TicketStatus.ACTIVO,
        },
        take: 2,
    });

    for (const ticket of ticketsToUpdate) {
        await prisma.ticket.update({
            where: { id: ticket.id },
            data: { orderId: sampleOrder.id },
        });
    }

    console.log(`✅ Created sample order with payment\n`);

    // ============================================
    // CREATE AUDIT LOG
    // ============================================
    console.log('📝 Creating audit logs...');

    await prisma.auditLog.create({
        data: {
            userId: admin.id,
            action: 'seed_database',
            entity: 'database',
            entityId: 'seed',
            newValue: {
                users: 5,
                events: events.length,
                tandas: tandasCount,
            },
            reason: 'Initial database seed',
            ipAddress: '127.0.0.1',
            userAgent: 'Prisma Seed Script',
        },
    });

    console.log(`✅ Created audit logs\n`);

    // ============================================
    // SUMMARY
    // ============================================
    const userCount = await prisma.user.count();
    const eventCount = await prisma.event.count();
    const tandaCount = await prisma.tanda.count();
    const ticketCount = await prisma.ticket.count();
    const orderCount = await prisma.order.count();

    console.log('='.repeat(50));
    console.log('✅ SEED COMPLETED SUCCESSFULLY!\n');
    console.log('📊 Summary:');
    console.log(`   - Users: ${userCount}`);
    console.log(`   - Events: ${eventCount}`);
    console.log(`   - Tandas: ${tandaCount}`);
    console.log(`   - Tickets: ${ticketCount}`);
    console.log(`   - Orders: ${orderCount}`);
    console.log('='.repeat(50));
    console.log('\n🔐 Demo Login Credentials:');
    console.log('   Email: admin@yoteinvito.test');
    console.log('   Email: productora@yoteinvito.test');
    console.log('   Email: rrpp@yoteinvito.test');
    console.log('   Email: scanner@yoteinvito.test');
    console.log('   Email: user@yoteinvito.test');
    console.log('   Password (all): demo1234\n');
    console.log('='.repeat(50));
}

main()
    .then(async () => {
        await prisma.$disconnect();
    })
    .catch(async (e) => {
        console.error('❌ Error during seed:', e);
        await prisma.$disconnect();
        process.exit(1);
    });
