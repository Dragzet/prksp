from django.test import TestCase
from django.urls import reverse

from .models import Equipmant, RepairRequest


class RepairRequestModelTests(TestCase):
	def test_default_status_and_priority(self):
		equipment = Equipmant.objects.create(inventory_number='INV-001', name='Компрессор')
		repair_request = RepairRequest.objects.create(
			equipment=equipment,
			title='Проверка давления',
			description='Падает давление при включении',
			requester_name='Иван Петров',
		)

		self.assertEqual(repair_request.status, RepairRequest.Status.NEW)
		self.assertEqual(repair_request.priority, RepairRequest.Priority.MEDIUM)


class RepairRequestViewTests(TestCase):
	def setUp(self):
		self.equipment = Equipmant.objects.create(inventory_number='INV-100', name='Токарный станок')
		self.request_item = RepairRequest.objects.create(
			equipment=self.equipment,
			title='Шум в моторе',
			description='Посторонний звук после запуска',
			requester_name='Алексей Смирнов',
			status=RepairRequest.Status.NEW,
			priority=RepairRequest.Priority.HIGH,
		)

	def test_list_page_opens(self):
		response = self.client.get(reverse('request_list'))
		self.assertEqual(response.status_code, 200)
		self.assertContains(response, 'Шум в моторе')

	def test_create_request(self):
		payload = {
			'equipment': self.equipment.id,
			'title': 'Сломан индикатор',
			'description': 'Не показывает температуру',
			'requester_name': 'Олег Макаров',
			'requester_phone': '+79000000000',
			'status': RepairRequest.Status.NEW,
			'priority': RepairRequest.Priority.LOW,
			'planned_date': '2026-05-01',
		}

		response = self.client.post(reverse('request_create'), data=payload)

		self.assertEqual(response.status_code, 302)
		self.assertTrue(RepairRequest.objects.filter(title='Сломан индикатор').exists())

	def test_update_request(self):
		payload = {
			'equipment': self.equipment.id,
			'title': 'Шум в моторе обновлен',
			'description': self.request_item.description,
			'requester_name': self.request_item.requester_name,
			'requester_phone': '',
			'status': RepairRequest.Status.IN_PROGRESS,
			'priority': RepairRequest.Priority.HIGH,
			'planned_date': '',
		}

		response = self.client.post(reverse('request_update', args=[self.request_item.id]), data=payload)

		self.assertEqual(response.status_code, 302)
		self.request_item.refresh_from_db()
		self.assertEqual(self.request_item.status, RepairRequest.Status.IN_PROGRESS)
		self.assertEqual(self.request_item.title, 'Шум в моторе обновлен')

	def test_filter_by_status(self):
		RepairRequest.objects.create(
			equipment=self.equipment,
			title='Диагностика подшипника',
			description='Проверка на люфт',
			requester_name='Николай Романов',
			status=RepairRequest.Status.DONE,
			priority=RepairRequest.Priority.MEDIUM,
		)

		response = self.client.get(reverse('request_list'), data={'status': RepairRequest.Status.DONE})

		self.assertEqual(response.status_code, 200)
		self.assertContains(response, 'Диагностика подшипника')
		self.assertNotContains(response, 'Шум в моторе')


class RepairRequestApiTests(TestCase):
	def setUp(self):
		equipment = Equipmant.objects.create(inventory_number='INV-777', name='Фрезерный станок')
		self.request_item = RepairRequest.objects.create(
			equipment=equipment,
			title='Не включается',
			description='После подачи питания индикатор не горит',
			requester_name='Мария Павлова',
		)

	def test_delete_request_returns_204_without_body(self):
		response = self.client.delete(reverse('api_repair_request_detail', args=[self.request_item.id]))

		self.assertEqual(response.status_code, 204)
		self.assertEqual(response.content, b'')
		self.assertFalse(RepairRequest.objects.filter(id=self.request_item.id).exists())

