# DEMONSTRATION MATERIAL: Breadth-first search
from collections import deque

def bfs(graph, start):
    seen, order, q = {start}, [], deque([start])
    while q:
        n = q.popleft(); order.append(n)
        for m in graph.get(n, []):
            if m not in seen: seen.add(m); q.append(m)
    return order

print(bfs({'A':['B','C'],'B':['D'],'C':['D'],'D':[]}, 'A'))
