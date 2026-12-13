import {Prisma} from '@prisma/client';
import {EventService} from '../src/services/event.service';import {eventRepository} from '../src/repositories/event.repository';jest.mock('../src/repositories/event.repository',()=>({eventRepository:{create:jest.fn(),findById:jest.fn(),listUpcoming:jest.fn(),search:jest.fn(),update:jest.fn(),delete:jest.fn(),countBookings:jest.fn(),addSeats:jest.fn()}}));
const service=new EventService();beforeEach(()=>jest.clearAllMocks());
describe('event management',()=>{it('rejects deleting an event that has bookings',async()=>{(eventRepository.findById as jest.Mock).mockResolvedValue({id:'e1'});(eventRepository.countBookings as jest.Mock).mockResolvedValue(1);await expect(service.remove('e1')).rejects.toMatchObject({statusCode:409});expect(eventRepository.delete).not.toHaveBeenCalled();});it('returns not found when updating an unknown event',async()=>{(eventRepository.findById as jest.Mock).mockResolvedValue(null);await expect(service.update('missing',{name:'Changed'})).rejects.toMatchObject({statusCode:404});});it('adds seats rather than replacing the existing inventory',async()=>{(eventRepository.findById as jest.Mock).mockResolvedValue({id:'e1'});(eventRepository.addSeats as jest.Mock).mockResolvedValue({id:'e1',seatsAvailable:15});await service.addSeats('e1',5);expect(eventRepository.addSeats).toHaveBeenCalledWith('e1',5);});});

describe('event creation and uniqueness',()=>{
 it('returns a clear conflict when an event code is already used',async()=>{
  (eventRepository.create as jest.Mock).mockRejectedValue(new Prisma.PrismaClientKnownRequestError('Unique constraint failed',{code:'P2002',clientVersion:'test'}));
  await expect(service.create({code:'EV-2',name:'Meetup',venue:'Hall',category:'Tech',startsAt:new Date(Date.now()+86400000).toISOString(),ticketPrice:5000,seatsAvailable:20})).rejects.toMatchObject({statusCode:409,message:'An event with this code already exists'});
 });
 it('converts the ISO start time into a Date for Prisma',async()=>{
  (eventRepository.create as jest.Mock).mockResolvedValue({id:'e2'});
  const startsAt=new Date(Date.now()+86400000).toISOString();
  await service.create({code:'EV-2',name:'Meetup',venue:'Hall',category:'Tech',startsAt,ticketPrice:5000,seatsAvailable:20});
  expect(eventRepository.create).toHaveBeenCalledWith(expect.objectContaining({startsAt:new Date(startsAt)}));
 });
});
