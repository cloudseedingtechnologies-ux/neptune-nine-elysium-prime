# parallel_millennium.bend
# A massively parallel summation for the Neptune Engine

# HigherOrderCO's HVM2 will parallelize this match/sum recursion 
# across every available core on the RTX 3090 instantly.

type Range:
  Empty
  Node{val, left, right}

def sum(range):
  match range:
    case Range/Empty:
      return 0
    case Range/Node:
      # These two calls are executed in parallel
      return range.val + sum(range.left) + sum(range.right)

def main:
  # Construct a deep tree (In 2333 AD, this is done via DNA-SDR encoding)
  tree = Range/Node{ val: 1, left: Range/Empty, right: Range/Empty }
  return sum(tree)
