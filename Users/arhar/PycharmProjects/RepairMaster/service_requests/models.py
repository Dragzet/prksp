from django.db import models
from django.utils import timezone


class Equipmant(models.Model):
	inventory_number = models.CharField(max_length=64, unique=True)
	name = models.CharField(max_length=150)
	model_name = models.CharField(max_length=120, blank=True)
	location = models.CharField(max_length=120, blank=True)

	class Meta:
		ordering = ['name']
		verbose_name = 'Оборудование'
		verbose_name_plural = 'Оборудование'

	def __str__(self) -> str:
		return f'{self.name} ({self.inventory_number})'


class RepairRequest(models.Model):
	class Status(models.TextChoices):
		NEW = 'new', 'Новая'
		IN_PROGRESS = 'in_progress', 'В работе'
		WAITING_PARTS = 'waiting_parts', 'Ожидание запчастей'
		DONE = 'done', 'Выполнена'
		CANCELED = 'canceled', 'Отменена'

	class Priority(models.TextChoices):
		LOW = 'low', 'Низкий'
		MEDIUM = 'medium', 'Средний'
		HIGH = 'high', 'Высокий'
		CRITICAL = 'critical', 'Критический'

	equipment = models.ForeignKey(Equipmant, on_delete=models.PROTECT, related_name='repair_requests')
	title = models.CharField(max_length=180)
	description = models.TextField()
	requester_name = models.CharField(max_length=120)
	requester_phone = models.CharField(max_length=30, blank=True)
	requester_contact = models.CharField(max_length=120, blank=True)
	assigned_to = models.CharField(max_length=120, blank=True)
	notes = models.TextField(blank=True)
	status = models.CharField(max_length=20, choices=Status.choices, default=Status.NEW)
	priority = models.CharField(max_length=20, choices=Priority.choices, default=Priority.MEDIUM)
	planned_date = models.DateField(null=True, blank=True)
	completed_at = models.DateTimeField(null=True, blank=True)
	created_at = models.DateTimeField(auto_now_add=True)
	updated_at = models.DateTimeField(auto_now=True)

	class Meta:
		ordering = ['-created_at']
		verbose_name = 'Заявка на ремонт'
		verbose_name_plural = 'Заявки на ремонт'

	def __str__(self) -> str:
		return f'#{self.pk} {self.title}'

	def save(self, *args, **kwargs):
		if self.status == self.Status.DONE and self.completed_at is None:
			self.completed_at = timezone.now()
		elif self.status != self.Status.DONE:
			self.completed_at = None
		super().save(*args, **kwargs)

