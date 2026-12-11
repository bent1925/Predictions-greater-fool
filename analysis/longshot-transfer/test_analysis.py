import math
import unittest

from analyze import cheap_side, logit, logloss, sigmoid, slope
from collect import seconds


class AnalysisTest(unittest.TestCase):
    def test_symmetric_mapping(self):
        for p in (.02,.1,.3,.5,.7,.98):
            z = logit(p)
            self.assertAlmostEqual(sigmoid(z),p)
            self.assertAlmostEqual(sigmoid(1.5*z)+sigmoid(1.5*logit(1-p)),1)

    def test_log_loss(self):
        self.assertAlmostEqual(logloss(logit(.2),1),-math.log(.2))
        self.assertAlmostEqual(logloss(logit(.2),0),-math.log(.8))

    def test_known_slope(self):
        x = [logit(.2)] * 100 + [logit(.8)] * 100
        y = [1] * 10 + [0] * 90 + [1] * 90 + [0] * 10
        self.assertAlmostEqual(slope(x,y,5),logit(.1)/logit(.2))

    def test_tail_boundary(self):
        self.assertEqual(cheap_side(.8),.2)

    def test_clock(self):
        self.assertEqual(seconds("5:00"),300)
        self.assertEqual(seconds("4:56"),296)
        self.assertEqual(seconds("10.4"),10.4)
        self.assertIsNone(seconds("end"))


if __name__=="__main__":
    unittest.main()
