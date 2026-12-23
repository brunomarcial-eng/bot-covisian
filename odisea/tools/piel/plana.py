from mano import *
br=W0[:,[i for i,n in enumerate(N) if n.startswith('l_') and any(k in n for k in('wrist','pinky','ring','middle','index','thumb'))]].sum(1); ok=(br>.4)&(V0[:,0]>.24); u,t=recorta(T0,ok,len(V0)); X=np.stack([sd,fd,-nd],1); X[:,2]*=1
if np.linalg.det(X)<0: print('zurda')
P=(V0[u]-mu)@X; guarda('plana',P*ESC,t)
for f in range(5): print(f,[((J(n)-mu)@X*ESC*1000).round(1).tolist() for n in DED[f]])
