from django.apps import AppConfig



class MainConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'main'

    def ready(self): 
        print("AWESOMESAUCE")
        ### load dummy data
        from . import init_data
        init_data.init_data_models()


