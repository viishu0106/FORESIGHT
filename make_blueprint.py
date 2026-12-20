from PIL import Image
import cv2, numpy as np
src=cv2.imread('public/city-street.jpg')
gray=cv2.cvtColor(src,cv2.COLOR_BGR2GRAY)
soft=cv2.bilateralFilter(gray,7,55,55)
edges=cv2.Canny(soft,50,115)
# combine thin structural edges with fine detail
fine=cv2.Canny(gray,95,170)
edges=np.maximum(edges, (fine*.55).astype(np.uint8))
# Hough emphasizes precise facade lines
lines=cv2.HoughLinesP(edges,1,np.pi/180,threshold=70,minLineLength=26,maxLineGap=6)
struct=np.zeros_like(edges)
if lines is not None:
 for item in lines[:2200]:
  x1,y1,x2,y2=item[0]; cv2.line(struct,(x1,y1),(x2,y2),170,1,cv2.LINE_AA)
edge=np.maximum(edges,struct)
h,w=gray.shape
# dark sage tonal print with low-contrast faint image structure
base=np.zeros((h,w,3),dtype=np.float32)
base[:]=[30,49,43]
base += ((gray.astype(np.float32)/255)-.48)[:,:,None]*np.array([12,18,14])
# slight warm brightness at horizon
base += (np.clip((h*.52-np.arange(h)) / (h*.52),0,1)*8)[:,None,None]
strength=(edge.astype(np.float32)/255)[:,:,None]
color=np.array([221,231,214],dtype=np.float32)
base=base*(1-strength*.84)+color*strength*.84
# subtle architectural grid for drafting texture
for x in range(0,w,76): base[:,x,:]=base[:,x,:]*.88+np.array([126,151,131])*.12
for y in range(0,h,76): base[y,:,:]=base[y,:,:]*.88+np.array([126,151,131])*.12
Image.fromarray(np.uint8(np.clip(base,0,255))).save('public/city-blueprint.jpg',quality=92)
