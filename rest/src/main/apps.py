from django.apps import AppConfig
from django.db.models.signals import post_migrate



class MainConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'main'

    def ready(self): 
        print("AWESOMESAUCE")
        ### load dummy data
        from . import init_data
        post_migrate.connect(init_data.init_data_models, sender=self)


