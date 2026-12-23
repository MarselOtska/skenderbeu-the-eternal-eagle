"""Generate original unlettered concept studies with MFLUX 0.25, locally."""
from mflux.models.common.config import ModelConfig
from mflux.models.z_image import ZImageTurbo
import sys,os
from pathlib import Path
model=ZImageTurbo(model_config=ModelConfig.z_image_turbo(),model_path=os.environ.get('EAGLE_MODEL','/tmp/eagle-art/model'))
base='A cinematic still from a live action period drama shot on 35mm film with realistic fine tactile materials, 24mm anamorphic wide lens. Fifteenth century Albania. Muted natural color grade, strong atmosphere, luminous highlights against deep detailed shadows, warm side light from the upper left and cool slate shadows. A completely empty place. No people, no words, no lettering. '
studies={
'fortress':(527,'Epic wide landscape photograph. An imposing medieval Albanian limestone fortress with a massive square crenelated watchtower and weathered defensive walls stands on a precipitous rocky cliff at the FAR RIGHT of the image. One single deep crimson red flag billows in the wind from a tall pole on the highest tower, silhouetted against luminous clouds. The top of the flag is well below the top edge of the frame. The crag and fortress take up just the right third of the frame. On the left two thirds a vast dark moody alpine valley full of dense blue grey mist and layers of rugged receding mountains, distant rocky peaks dissolve in low clouds. Early dawn, broken storm clouds, amber shafts of sunlight graze the stone towers, silver fog rolls around the base of the cliff. Very dark foreground and edges. Restrained moody historical cinematography, finely detailed film photograph, monumental, austere.'),
'horizon':(305,'Aerial panorama of rugged peaks of the Albanian Alps at dawn, golden sunlight from upper left across layers of dark blue limestone crags soaring above misty valleys full of rolling low cloud and smoke, streaky pale peach sky. Wilderness, tranquil, atmospheric, majestic, dark shadowy rocky foreground.'),
'gate':(113,'Frontal view along a cobbled causeway to one enormous round arch dark entrance through a huge fortress made of rough weathered grey limestone masonry blocks, two square towers and a single red hanging banner, pools of morning mist, angled golden sunlight.'),
'gallery':(644,'Interior architectural photograph of a silent dark medieval stone portrait gallery in an Albanian castle, soaring barrel vaulted ceiling with stone arch ribs and an open arched portal in the far wall, large vertically oriented renaissance portrait of a man in a red cap with a long white beard in a dark bronze frame on the right wall with soft museum lighting. Strong angled beam of dusty sunlight through a slit window on the left across the stone floor.'),
'archive':(878,'Interior photograph in a medieval castle archive, broad vaulted stone room with tall arches and huge antique parchment nautical map in a dark bronze frame on the right, dark limestone slab floor, sunlight through a narrow opening at left, shadowy archway ahead.'),
'object':(144,'Museum interior, very dark imposing barrel vaulted stone chamber, single small iron helmet with a bronze goat head crest displayed on a square black stone pedestal on the right in a shaft of warm light. Deep shadows and a stone arch at the end of the hall.'),
'memorial':(91,'Inside a vast dark medieval stone hall looking out through a tall round arched doorway towards layers of majestic distant mountain peaks and cream colored mist, sunrise, limestone floor with a bright shaft of warm daylight.') }
Path('plans').mkdir(exist_ok=True)
for key in sys.argv[1:] or studies:
 seed,prompt=studies[key]
 large=key in ('fortress','horizon')
 print('Generating',key,flush=True)
 model.generate_image(seed=seed,prompt=base+prompt,num_inference_steps=9 if large else 6,width=1344 if large else 896,height=800 if large else 512).save('plans/'+key+'.png')
